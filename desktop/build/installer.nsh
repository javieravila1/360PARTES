!macro customInstall
  DetailPrint "Registrando protocolo partes360:// en Windows..."
  WriteRegStr HKCU "Software\Classes\partes360" "" "URL:360PARTES Desktop Protocol"
  WriteRegStr HKCU "Software\Classes\partes360" "URL Protocol" ""
  WriteRegStr HKCU "Software\Classes\partes360\DefaultIcon" "" "$INSTDIR\360PARTES.exe,0"
  WriteRegStr HKCU "Software\Classes\partes360\shell\open\command" "" '"$INSTDIR\360PARTES.exe" "%1"'
!macroend

!macro customUnInstall
  DeleteRegKey HKCU "Software\Classes\partes360"
!macroend
