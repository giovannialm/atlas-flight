Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"
Name "Atlas Flight"
OutFile "..\outputs\Atlas-Flight-Setup-1.5.0-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\Atlas Flight"
RequestExecutionLevel user
SetCompressor /SOLID zlib

VIProductVersion "1.5.0.0"
VIAddVersionKey "ProductName" "Atlas Flight"
VIAddVersionKey "FileDescription" "Instalador do Atlas Flight para simulação"
VIAddVersionKey "FileVersion" "1.5.0"
VIAddVersionKey "LegalCopyright" "Atlas Flight • Uso educacional"
!define MUI_ICON "runtime\resources\app\atlas.ico"
!define MUI_UNICON "runtime\resources\app\atlas.ico"
!define MUI_WELCOMEPAGE_TITLE "Instalar o Atlas Flight"
!define MUI_WELCOMEPAGE_TEXT "Mapas, cartas e planejamento para simulação de voo. Apenas para estudo. Não use para navegação real.$\r$\n$\r$\nFeche qualquer versão anterior antes de continuar."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\AtlasFlight.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"
!define REG "Software\Microsoft\Windows\CurrentVersion\Uninstall\AtlasFlightSim"
Var Cmd
Var Portable
Section
SetShellVarContext current
${GetParameters} $Cmd
ClearErrors
${GetOptions} $Cmd "/PORTABLE" $Portable
${If} ${Errors}
StrCpy $Portable "no"
${Else}
StrCpy $Portable "yes"
${EndIf}
!include "payload.nsh"
${If} $Portable == "no"
WriteUninstaller "$INSTDIR\Uninstall.exe"
CreateShortCut "$SMPROGRAMS\Atlas Flight.lnk" "$INSTDIR\AtlasFlight.exe"
CreateShortCut "$DESKTOP\Atlas Flight.lnk" "$INSTDIR\AtlasFlight.exe"
WriteRegStr HKCU "${REG}" "DisplayName" "Atlas Flight"
WriteRegStr HKCU "${REG}" "DisplayIcon" "$INSTDIR\AtlasFlight.exe"
WriteRegStr HKCU "${REG}" "DisplayVersion" "1.5.0"
WriteRegStr HKCU "${REG}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
${EndIf}
SectionEnd
Section "Uninstall"
SetShellVarContext current
Delete "$SMPROGRAMS\Atlas Flight.lnk"
Delete "$DESKTOP\Atlas Flight.lnk"
DeleteRegKey HKCU "${REG}"
!include "clean.nsh"
Delete "$INSTDIR\Uninstall.exe"
RMDir "$INSTDIR"
SectionEnd

