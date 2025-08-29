# Villain GPC Script Reference Guide

This reference guide provides comprehensive information about writing GPC scripts for Cronus Zen devices targeting PS5 gaming.

## Table of Contents

1. [GPC Basics for Cronus Zen](#gpc-basics-for-cronus-zen)
2. [Built-in GPC Functions](#built-in-gpc-functions)
3. [PS5 Controller Mapping](#ps5-controller-mapping)
4. [Combo Sequences](#combo-sequences)
5. [Aim Assist Examples](#aim-assist-examples)
6. [Best Practices](#best-practices)

## GPC Basics for Cronus Zen

### Variables and Constants

```gpc
// Variable declarations (C-based syntax)
int counter = 0;
int maxRetries = 3;
int isRunning = TRUE;

// Constants using #define
#define AIM_SPEED 15
#define TRIGGER_THRESHOLD 50
#define RECOIL_STRENGTH 25

// Boolean values
int isActive = TRUE;   // or FALSE
int buttonPressed = FALSE;

// Data types in GPC
int intValue = 100;           // Integer
fixed floatValue = 12.5;      // Fixed-point decimal
int boolValue = TRUE;         // Boolean (TRUE/FALSE)
```

## Built-in GPC Functions

### Core Input/Output Functions

```gpc
// Read controller input (returns 0-100)
int triggerValue = get_val(PS4_R2);
int stickX = get_val(PS4_RX);

// Set controller output (0-100)
set_val(PS4_R2, 100);        // Full trigger press
set_val(PS4_RX, 50);         // Center stick position

// Timing functions
wait(100);                   // Wait 100 milliseconds

// Combo execution
combo_run(MY_COMBO);         // Execute combo sequence
combo_stop(MY_COMBO);        // Stop combo sequence
```

## PS5 Controller Mapping

### Button Identifiers

```gpc
// Face buttons
PS4_SQUARE, PS4_TRIANGLE, PS4_CIRCLE, PS4_CROSS

// Shoulder buttons
PS4_L1, PS4_L2, PS4_R1, PS4_R2

// Analog sticks (values -100 to +100)
PS4_LX, PS4_LY    // Left stick X/Y
PS4_RX, PS4_RY    // Right stick X/Y
PS4_L3, PS4_R3    // Stick clicks

// D-Pad
PS4_UP, PS4_DOWN, PS4_LEFT, PS4_RIGHT

// System buttons
PS4_SHARE, PS4_OPTIONS, PS4_PS, PS4_TOUCHPAD
```

## Combo Sequences

### Basic Combo Structure

```gpc
combo COMBO_NAME {
    // Combo steps go here
    set_val(button, value);
    wait(time);
    // More steps...
}
```

## Aim Assist Examples

### Micro-Movement Aim Assist

```gpc
#define AIM_RADIUS 5
#define AIM_SPEED 20
int aim_step = 0;

combo AIM_ASSIST {
    if(aim_step == 0) {
        set_val(PS4_RX, AIM_RADIUS);
    }
    if(aim_step == 1) {
        set_val(PS4_RY, AIM_RADIUS);
    }
    if(aim_step == 2) {
        set_val(PS4_RX, -AIM_RADIUS);
    }
    if(aim_step == 3) {
        set_val(PS4_RY, -AIM_RADIUS);
        aim_step = -1;
    }
    aim_step++;
    wait(AIM_SPEED);
}
```

### Anti-Recoil Control

```gpc
#define RECOIL_Y 25

combo ANTI_RECOIL {
    set_val(PS4_RY, get_val(PS4_RY) + RECOIL_Y);
    wait(20);
}
```
