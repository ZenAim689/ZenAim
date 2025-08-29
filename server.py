#!/usr/bin/env python3
"""
Simple HTTP Server for Script Management Platform
Serves static files and handles basic file operations
"""

import os
import json
import mimetypes
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import cgi
import tempfile
import shutil

class ScriptManagerHandler(BaseHTTPRequestHandler):
    
    def do_GET(self):
        """Handle GET requests"""
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        # Serve static files
        if path == '/' or path == '':
            path = '/index.html'
        
        # Remove leading slash and handle file paths
        file_path = path.lstrip('/')
        
        # Security check - prevent directory traversal
        if '..' in file_path or file_path.startswith('/'):
            self.send_error(403, "Forbidden")
            return
        
        # Serve files from current directory
        if os.path.exists(file_path) and os.path.isfile(file_path):
            self.serve_file(file_path)
        else:
            self.send_error(404, "File not found")
    
    def do_POST(self):
        """Handle POST requests"""
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path == '/api/upload':
            self.handle_file_upload()
        elif path == '/api/save-script':
            self.handle_save_script()
        elif path == '/api/load-scripts':
            self.handle_load_scripts()
        else:
            self.send_error(404, "API endpoint not found")
    
    def serve_file(self, file_path):
        """Serve a static file"""
        try:
            with open(file_path, 'rb') as file:
                content = file.read()
            
            # Determine content type
            content_type, _ = mimetypes.guess_type(file_path)
            if content_type is None:
                content_type = 'application/octet-stream'
            
            self.send_response(200)
            self.send_header('Content-Type', content_type)
            self.send_header('Content-Length', str(len(content)))
            self.send_header('Cache-Control', 'no-cache')
            self.end_headers()
            
            self.wfile.write(content)
            
        except IOError:
            self.send_error(500, "Internal server error")
    
    def handle_file_upload(self):
        """Handle file upload requests"""
        try:
            # Parse multipart form data
            form = cgi.FieldStorage(
                fp=self.rfile,
                headers=self.headers,
                environ={
                    'REQUEST_METHOD': 'POST',
                    'CONTENT_TYPE': self.headers['Content-Type'],
                }
            )
            
            if 'file' not in form:
                self.send_json_response(400, {'error': 'No file provided'})
                return
            
            file_item = form['file']
            if not file_item.filename:
                self.send_json_response(400, {'error': 'No file selected'})
                return
            
            # Create uploads directory if it doesn't exist
            uploads_dir = 'uploads'
            os.makedirs(uploads_dir, exist_ok=True)
            
            # Save uploaded file
            file_path = os.path.join(uploads_dir, file_item.filename)
            with open(file_path, 'wb') as output_file:
                shutil.copyfileobj(file_item.file, output_file)
            
            # Read file content
            with open(file_path, 'r', encoding='utf-8') as content_file:
                content = content_file.read()
            
            response_data = {
                'success': True,
                'filename': file_item.filename,
                'content': content,
                'message': 'File uploaded successfully'
            }
            
            self.send_json_response(200, response_data)
            
        except Exception as e:
            self.send_json_response(500, {'error': f'Upload failed: {str(e)}'})
    
    def handle_save_script(self):
        """Handle save script requests"""
        try:
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            script_data = json.loads(post_data.decode('utf-8'))
            
            # Create scripts directory if it doesn't exist
            scripts_dir = 'saved_scripts'
            os.makedirs(scripts_dir, exist_ok=True)
            
            # Generate filename from script name
            script_name = script_data.get('name', 'untitled')
            safe_name = ''.join(c for c in script_name if c.isalnum() or c in (' ', '-', '_')).rstrip()
            filename = f"{safe_name}.js"
            file_path = os.path.join(scripts_dir, filename)
            
            # Save script content
            with open(file_path, 'w', encoding='utf-8') as script_file:
                script_file.write(script_data.get('content', ''))
            
            # Save metadata
            metadata = {
                'name': script_data.get('name'),
                'category': script_data.get('category'),
                'tags': script_data.get('tags', []),
                'created': script_data.get('created'),
                'modified': script_data.get('modified'),
                'filename': filename
            }
            
            metadata_path = os.path.join(scripts_dir, f"{safe_name}.meta.json")
            with open(metadata_path, 'w', encoding='utf-8') as meta_file:
                json.dump(metadata, meta_file, indent=2)
            
            response_data = {
                'success': True,
                'message': 'Script saved successfully',
                'filename': filename
            }
            
            self.send_json_response(200, response_data)
            
        except Exception as e:
            self.send_json_response(500, {'error': f'Save failed: {str(e)}'})
    
    def handle_load_scripts(self):
        """Handle load scripts requests"""
        try:
            scripts_dir = 'saved_scripts'
            scripts = []
            
            if os.path.exists(scripts_dir):
                for filename in os.listdir(scripts_dir):
                    if filename.endswith('.meta.json'):
                        meta_path = os.path.join(scripts_dir, filename)
                        with open(meta_path, 'r', encoding='utf-8') as meta_file:
                            metadata = json.load(meta_file)
                        
                        script_filename = metadata.get('filename', '')
                        script_path = os.path.join(scripts_dir, script_filename)
                        
                        if os.path.exists(script_path):
                            with open(script_path, 'r', encoding='utf-8') as script_file:
                                content = script_file.read()
                            
                            script_data = {
                                **metadata,
                                'content': content
                            }
                            scripts.append(script_data)
            
            response_data = {
                'success': True,
                'scripts': scripts
            }
            
            self.send_json_response(200, response_data)
            
        except Exception as e:
            self.send_json_response(500, {'error': f'Load failed: {str(e)}'})
    
    def send_json_response(self, status_code, data):
        """Send JSON response"""
        response_data = json.dumps(data, indent=2)
        
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(response_data)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
        
        self.wfile.write(response_data.encode('utf-8'))
    
    def do_OPTIONS(self):
        """Handle OPTIONS requests for CORS"""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

def run_server():
    """Run the HTTP server"""
    server_address = ('0.0.0.0', 5000)
    httpd = HTTPServer(server_address, ScriptManagerHandler)
    
    print("Script Management Platform Server")
    print(f"Server running on http://0.0.0.0:5000")
    print("Press Ctrl+C to stop the server")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
        httpd.shutdown()

if __name__ == '__main__':
    run_server()
