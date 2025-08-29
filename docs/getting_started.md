# Getting Started with Cronus Zen GPC Script Manager

Welcome to the Cronus Zen GPC Script Manager! This guide will help you get started with creating, managing, and compiling GPC scripts for your Cronus Zen device.

## Overview

The Cronus Zen GPC Script Manager is designed to help you create and manage GPC (GamePack Creator) scripts for Cronus Zen devices. It provides a user-friendly interface for writing, testing, and organizing GPC scripts optimized for PS5 gaming.

## Features

- **GPC Script Editor**: Full-featured code editor for writing GPC scripts
- **Script Library**: Organize and manage your Cronus Zen scripts by category
- **Syntax Testing**: Validate your GPC syntax before deploying to device
- **Configuration Management**: Customize script parameters and execution settings
- **File Management**: Upload, download, and share .gpc files easily

## Getting Started

### 1. Creating Your First GPC Script

1. Click the **"New GPC Script"** button in the sidebar
2. Enter a descriptive name for your script
3. Write your GPC code in the editor using C-based syntax
4. Save your script using the **"Save"** button

### 2. Basic GPC Script Structure

Here's a basic template for GPC scripts:

```gpc
// Basic GPC Script Template for PS5
#define TRIGGER_THRESHOLD 50

main {
    // Main loop runs continuously on Cronus Zen
    
    if(get_val(PS4_L2) > TRIGGER_THRESHOLD) {
        // Left trigger pressed - add your logic here
        combo_run(MY_COMBO);
    }
}

// Define your combo sequences
combo MY_COMBO {
    set_val(PS4_RX, 10);  // Move right stick
    wait(50);             // Wait 50ms
    set_val(PS4_RX, 0);   // Reset position
    wait(50);
```
