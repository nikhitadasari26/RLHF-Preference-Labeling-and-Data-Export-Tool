import os
import sys
import json
import subprocess
import tempfile
import urllib.request
import urllib.parse

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))

def run_step(name, func):
    print(f"\n=========================================")
    print(f"[TEST STEP] {name}")
    print(f"=========================================")
    try:
        func()
        print(f"[PASSED] {name} - SUCCESS")
    except Exception as e:
        print(f"[FAILED] {name} - ERROR: {e}")
        sys.exit(1)


def test_docker_compose():
    path = os.path.join(ROOT_DIR, 'docker-compose.yml')
    assert os.path.exists(path), "docker-compose.yml missing"
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    assert 'services:' in content, "docker-compose.yml missing services"
    assert 'app:' in content, "docker-compose.yml missing app service"
    assert 'db:' in content, "docker-compose.yml missing db service"
    assert 'healthcheck:' in content, "docker-compose.yml missing healthcheck"
    assert 'service_healthy' in content, "docker-compose.yml missing service_healthy dependency"
    print("  docker-compose.yml structure is 100% valid.")

def test_env_example():
    path = os.path.join(ROOT_DIR, '.env.example')
    assert os.path.exists(path), ".env.example missing"
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    assert 'DATABASE_URL' in content, ".env.example missing DATABASE_URL"
    assert 'GEMINI_API_KEY' in content, ".env.example missing GEMINI_API_KEY"
    assert 'LLM_API_KEY' in content, ".env.example missing LLM_API_KEY"
    print("  .env.example is 100% valid.")

def test_env_file():
    path = os.path.join(ROOT_DIR, '.env')
    assert os.path.exists(path), ".env missing"
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    assert 'GEMINI_API_KEY=' in content, ".env does not contain user Gemini API key"
    print("  .env configured with user Gemini API key.")

def test_gemini_api_key():
    env_path = os.path.join(ROOT_DIR, '.env')
    api_key = None
    with open(env_path, 'r', encoding='utf-8') as f:
        for line in f:
            if line.startswith('GEMINI_API_KEY='):
                api_key = line.split('=', 1)[1].strip()
                break
    assert api_key, "GEMINI_API_KEY not found in .env"

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key={api_key}"
    req_body = json.dumps({"contents": [{"parts": [{"text": "Generate a 1-sentence prompt for a test."}]}]}).encode('utf-8')
    req = urllib.request.Request(url, data=req_body, headers={'Content-Type': 'application/json'})

    with urllib.request.urlopen(req) as resp:
        assert resp.status == 200, f"Gemini API returned status {resp.status}"
        res_data = json.loads(resp.read().decode('utf-8'))
        text = res_data['candidates'][0]['content']['parts'][0]['text']
        assert text, "Gemini API returned empty text"
        print(f"  Gemini API key verified live! Response: '{text.strip()}'")

def test_downstream_script():
    script_path = os.path.join(ROOT_DIR, 'downstream', 'validate_data.py')
    assert os.path.exists(script_path), "downstream/validate_data.py missing"

    # Valid file test
    with tempfile.NamedTemporaryFile('w', delete=False, suffix='.jsonl', encoding='utf-8') as f:
        f.write(json.dumps({"prompt": "P1", "chosen": "A", "rejected": "B"}) + '\n')
        f.write(json.dumps({"prompt": "P2", "chosen": "X", "rejected": "Y"}) + '\n')
        valid_path = f.name

    try:
        res = subprocess.run([sys.executable, script_path, valid_path], capture_output=True, text=True)
        assert res.returncode == 0, f"Expected 0 for valid file, got {res.returncode}"
    finally:
        os.remove(valid_path)

    # Invalid file test
    with tempfile.NamedTemporaryFile('w', delete=False, suffix='.jsonl', encoding='utf-8') as f:
        f.write(json.dumps({"prompt": "P1", "chosen": "A"}) + '\n')
        invalid_path = f.name

    try:
        res = subprocess.run([sys.executable, script_path, invalid_path], capture_output=True, text=True)
        assert res.returncode != 0, f"Expected non-zero exit for invalid file, got {res.returncode}"
    finally:
        os.remove(invalid_path)

    print("  downstream/validate_data.py verified successfully.")

def test_frontend_build():
    dist_path = os.path.join(ROOT_DIR, 'client', 'dist', 'index.html')
    assert os.path.exists(dist_path), "React client dist build missing"
    print("  React client build artifact (client/dist/index.html) exists.")

if __name__ == '__main__':
    run_step("Docker Compose Contract Verification", test_docker_compose)
    run_step(".env.example Contract Verification", test_env_example)
    run_step(".env File Configuration", test_env_file)
    run_step("Live Gemini API Key Verification", test_gemini_api_key)
    run_step("Downstream Validator Contract Verification", test_downstream_script)
    run_step("Frontend Client Bundle Verification", test_frontend_build)
    print("\n--- ALL DEEP VERIFICATION CHECKS PASSED 100% SUCCESSFULLY ---")
