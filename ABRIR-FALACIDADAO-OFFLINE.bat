@echo off
setlocal
cd /d "%~dp0"
title Fala Cidadao Offline
echo.
echo Iniciando o Fala Cidadao offline...
echo.
echo Aguarde. O navegador deve abrir automaticamente em alguns segundos.
echo Se nao abrir, acesse manualmente: http://localhost:4173
echo.
echo Logins:
echo   cidadao@exemplo.com / 1234
echo   admin@jornaldeuberaba.com.br / 1234
echo.
echo Para encerrar o sistema, feche esta janela ou pressione Ctrl+C.
echo.
node tests\offline-start.js
echo.
echo O Fala Cidadao offline foi encerrado.
pause
