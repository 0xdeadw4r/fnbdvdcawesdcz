import os
import sys
import secrets

# This must match main.cpp's SESSION_ID_PLACEHOLDER exactly
PLACEHOLDER = b"SENTINEL_SESSION_ID_00000000000000000000000000000000000000000000"

def create_session_exe(input_exe, session_id):
    if len(session_id) > 64:
        print("Error: Session ID too long (max 64 chars)")
        return False
    
    # Pad session ID with zeros to match placeholder length exactly
    new_data = f"SENTINEL_SESSION_ID_{session_id}".encode('ascii')
    new_data = new_data.ljust(len(PLACEHOLDER), b'\x00')

    with open(input_exe, "rb") as f:
        content = f.read()

    if PLACEHOLDER not in content:
        print("Error: Could not find placeholder in EXE. Make sure it's compiled with the placeholder string.")
        return False

    patched_content = content.replace(PLACEHOLDER, new_data)
    
    output_name = f".p9th_{session_id}.exe"
    try:
        with open(output_name, "wb") as f:
            f.write(patched_content)
    except Exception as e:
        print(f"Error writing output file: {e}")
        return False
    
    print(f"Successfully generated: {output_name}")
    return True

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python session_builder.py <path_to_p9th.exe> [optional_session_id]")
        sys.exit(1)

    input_path = sys.argv[1]
    session_id = sys.argv[2] if len(sys.argv) > 2 else secrets.token_hex(16)

    if not create_session_exe(input_path, session_id):
        sys.exit(1)
    
    sys.exit(0)
