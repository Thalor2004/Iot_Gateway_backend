#!/bin/bash
cd /home/mantis/Gateway4.0/Gateway2.0/frontend || { echo "Failed to navigate to project directory"; exit 1; }
npm install > ~/Desktop/npm-install-log.txt 2>&1 
npm start > ~/Desktop/npm-start-log.txt 2>&1
