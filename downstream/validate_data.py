import sys
import os
import json

def validate_jsonl(filepath: str) -> bool:
    """
    Validates that a given .jsonl file adheres to the RLHF preference dataset contract.
    Each line must be a valid JSON object with string values for 'prompt', 'chosen', and 'rejected'.
    """
    if not os.path.exists(filepath):
        print(f"[ERROR] File not found: {filepath}", file=sys.stderr)
        return False

    line_count = 0
    valid_count = 0

    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            for line_num, line in enumerate(f, start=1):
                line = line.strip()
                if not line:
                    continue  # Ignore empty lines
                
                line_count += 1
                try:
                    data = json.loads(line)
                except Exception as parse_err:
                    print(f"[ERROR] Line {line_num} is not valid JSON: {parse_err}", file=sys.stderr)
                    return False

                if not isinstance(data, dict):
                    print(f"[ERROR] Line {line_num} is not a JSON object", file=sys.stderr)
                    return False

                # Required keys check
                for required_key in ['prompt', 'chosen', 'rejected']:
                    if required_key not in data:
                        print(f"[ERROR] Line {line_num} missing required key: '{required_key}'", file=sys.stderr)
                        return False
                    if not isinstance(data[required_key], str):
                        print(f"[ERROR] Line {line_num} key '{required_key}' must be a string", file=sys.stderr)
                        return False

                valid_count += 1

    except Exception as e:
        print(f"[ERROR] Failed to read file {filepath}: {e}", file=sys.stderr)
        return False

    if line_count == 0:
        print("[ERROR] JSONL file is empty", file=sys.stderr)
        return False

    print(f"[SUCCESS] Validated {valid_count} RLHF preference records in '{filepath}'. Dataset is 100% valid.")
    return True


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python validate_data.py <path_to_labels.jsonl>", file=sys.stderr)
        sys.exit(1)

    jsonl_path = sys.argv[1]
    is_valid = validate_jsonl(jsonl_path)
    
    if is_valid:
        sys.exit(0)
    else:
        sys.exit(1)
