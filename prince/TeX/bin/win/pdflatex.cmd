rem @echo off
call %1
setlocal enabledelayedexpansion
pushd "%2"
set path="%MSITEXBIN%";%path%
pdflatex -interaction=batchmode -shell-escape %3
echo done > sentinel
popd
if "%6"=="--pause" (
  echo Press any key to close this window...
  pause >nul
)
exit

