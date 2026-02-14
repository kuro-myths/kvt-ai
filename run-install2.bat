@echo off
set PATH=C:\Program Files\nodejs;%PATH%
cd /d c:\laragon\www\kvt-ai\frontend
npm install --legacy-peer-deps > c:\laragon\www\kvt-ai\install-output.txt 2>&1
echo INSTALL_COMPLETE >> c:\laragon\www\kvt-ai\install-output.txt
