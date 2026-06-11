#!/usr/bin/env python3
"""정적 파일 서버 (선택 사항). index.html을 직접 열어도 동작합니다."""

from __future__ import annotations

import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get('PORT', '8080'))
ROOT = os.path.dirname(os.path.abspath(__file__))


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, format, *args):  # noqa: A003
        sys.stderr.write('[server] %s - %s\n' % (self.address_string(), format % args))


def main():
    server = ThreadingHTTPServer(('127.0.0.1', PORT), Handler)
    print(f'서버 실행: http://127.0.0.1:{PORT}')
    print('종료: Ctrl+C')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\n서버를 종료합니다.')
        server.server_close()


if __name__ == '__main__':
    main()
