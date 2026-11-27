import socket, json, sys
from pathlib import Path
code = Path(sys.argv[1]).read_text(encoding='utf-8')
with socket.create_connection(('localhost',9876), timeout=15) as s:
    s.settimeout(240)
    s.sendall(json.dumps({'type':'execute','code':code,'strict_json':True}).encode()+b'\0')
    data=b''
    while b'\0' not in data:
        chunk=s.recv(1048576)
        if not chunk: break
        data+=chunk
    print(data.rstrip(b'\0').decode())
