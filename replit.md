# Overview

The Cronus Zen GPC Script Manager is a specialized web application designed to help users create, manage, and organize GPC (GamePack Creator) scripts for Cronus Zen devices. It provides a browser-based environment for writing GPC scripts optimized for PS5 gaming, with features including aim assist, anti-recoil, rapid fire, and other automation capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend uses a traditional multi-page web application architecture built with vanilla JavaScript, HTML, and CSS. The main interface consists of:

- **Static HTML Structure**: Uses Bootstrap 5 for responsive UI components and Font Awesome for icons
- **Client-Side Script Management**: A JavaScript class-based architecture (`ScriptManager`) handles all frontend logic including GPC script CRUD operations, configuration management, and local storage
- **Component-Based Layout**: Sidebar navigation for script library, main editor area, console output, and configuration panels
- **Local Storage Persistence**: Scripts and configuration are stored in browser localStorage for persistence across sessions

## Backend Architecture

The backend is a lightweight Python HTTP server that serves static files and handles basic file operations:

- **Simple HTTP Server**: Custom `BaseHTTPRequestHandler` implementation for serving static content and handling API requests
- **File Upload Handling**: Supports .gpc file uploads with basic security checks to prevent directory traversal
- **API Endpoints**: RESTful endpoints for script management operations (`/api/upload`, `/api/save-script`, `/api/load-scripts`)
- **Static File Serving**: Serves HTML, CSS, JS, and documentation files directly from the filesystem

## Data Storage

The application uses a hybrid storage approach:

- **Client-Side Storage**: Browser localStorage for user GPC scripts, configuration, and session data
- **Server-Side File System**: Basic file operations for GPC script uploads and downloads
- **No Database**: Simple file-based storage without traditional database requirements

## Script Execution Environment

- **Browser-Based Execution**: Scripts run in the browser's JavaScript engine within a sandboxed environment
- **Console Output Integration**: Custom logging system that captures and displays script output in a dedicated console panel
- **Configuration Management**: Execution parameters like delays, loop counts, and logging preferences

# External Dependencies

## Frontend Libraries
- **Bootstrap 5.3.0**: CSS framework for responsive UI components and styling
- **Font Awesome 6.4.0**: Icon library for UI elements and visual indicators

## Backend Dependencies
- **Python Standard Library**: Uses built-in `http.server`, `json`, `os`, and `urllib` modules
- **No External Python Packages**: Self-contained server implementation without additional dependencies

## Browser APIs
- **File API**: For handling file uploads and downloads
- **localStorage API**: For client-side data persistence
- **Console API**: For script output and debugging

## Development Tools
- **Static File Server**: Python's built-in HTTP server for development and testing
- **Modern Browser Support**: Requires ES6+ JavaScript features for class-based architecture