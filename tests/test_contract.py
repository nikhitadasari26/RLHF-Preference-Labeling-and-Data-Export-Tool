import os
import sys
import subprocess
import tempfile

def test_downstream_validator():
    print("--- Testing Downstream Validator (validate_data.py) ---")
    validator_path = os.path.join(os.path.dirname(__file__), '..', 'downstream', 'validate_data.py')

    # 1. Test Valid JSONL
    with tempfile.NamedTemporaryFile('w', delete=False, suffix='.jsonl', encoding='utf-8') as f:
        f.write('{"prompt": "What is 2+2?", "chosen": "4", "rejected": "5"}\n')
        f.write('{"prompt": "Capital of France?", "chosen": "Paris", "rejected": "London"}\n')
        valid_file = f.name

    try:
        res = subprocess.run([sys.executable, validator_path, valid_file], capture_output=True, text=True)
        assert res.returncode == 0, f"Expected returncode 0 for valid JSONL, got {res.returncode}. Output:\n{res.stderr}"
        print("[PASSED] Valid JSONL accepted with exit code 0.")
    finally:
        os.remove(valid_file)

    # 2. Test Invalid JSONL (missing 'rejected' key)
    with tempfile.NamedTemporaryFile('w', delete=False, suffix='.jsonl', encoding='utf-8') as f:
        f.write('{"prompt": "What is 2+2?", "chosen": "4"}\n')
        invalid_file = f.name

    try:
        res = subprocess.run([sys.executable, validator_path, invalid_file], capture_output=True, text=True)
        assert res.returncode != 0, f"Expected non-zero returncode for invalid JSONL, got {res.returncode}."
        print("[PASSED] Invalid JSONL rejected with non-zero exit code.")
    finally:
        os.remove(invalid_file)

if __name__ == '__main__':
    test_downstream_validator()
    print("\n--- All local contract tests passed successfully ---")

