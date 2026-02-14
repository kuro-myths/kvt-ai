@echo off
set PATH=C:\Program Files\nodejs;%PATH%
cd /d c:\laragon\www\kvt-ai\frontend
if exist node_modules rmdir /s /q node_modules
npm install --legacy-peer-deps > c:\laragon\www\kvt-ai\install-output.txt 2>&1
echo INSTALL_COMPLETE >> c:\laragon\www\kvt-ai\install-output.txt
