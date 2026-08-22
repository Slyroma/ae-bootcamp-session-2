# Functional Requirements

## Introduction

This document lists the core functional requirements for the TODO app.

## Requirements

1. The user can create a task with a required name and an optional due date.
2. The user can edit a task without losing its existing values.
3. The user can mark a task complete or incomplete.
4. The user can delete a task after confirming the destructive action.
5. The user can sort tasks by due date, newest, or oldest.
6. Due-date sorting places incomplete dated tasks first, earliest date first, followed by incomplete undated tasks and completed tasks. Creation time and ID provide deterministic tie-breaking.
7. The interface identifies incomplete tasks whose due date has passed as overdue.
