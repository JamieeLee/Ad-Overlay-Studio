; Update-only customization for the pinned electron-builder NSIS assisted installer.
; A manually launched installer keeps its existing installation choices and Finish page.
!ifndef BUILD_UNINSTALLER
!macro customInstallMode
  ${if} ${isUpdated}
  ${andIf} ${isForceRun}
    ; initMultiUser has already selected the installed scope from the registry.
    ${if} $installMode == "all"
      StrCpy $isForceMachineInstall "1"
    ${else}
      StrCpy $isForceCurrentInstall "1"
    ${endIf}
  ${endIf}
!macroend

; Customize the real native install progress page, not a simulated timer.
; These page and control IDs are from NSIS Modern UI 2's InstallFiles page.
!macro customPageAfterChangeDir
  !define MUI_PAGE_CUSTOMFUNCTION_SHOW StudioUpdateProgressShow
  Function StudioUpdateProgressShow
    ${if} ${isUpdated}
    ${andIf} ${isForceRun}
      Push $0
      Push $1
      SendMessage $HWNDPARENT ${WM_SETTEXT} 0 "STR:Updating ${PRODUCT_NAME}"
      !insertmacro MUI_HEADER_TEXT "Installing update" "Studio will reopen automatically when finished."

      ; Match the desktop workspace's dark surface, light text and mint accent.
      SetCtlColors $HWNDPARENT F5F4FA 1C1B28
      GetDlgItem $0 $HWNDPARENT 1034
      SetCtlColors $0 F5F4FA 292A37
      GetDlgItem $0 $HWNDPARENT 1037
      SetCtlColors $0 A1EBD4 292A37
      GetDlgItem $0 $HWNDPARENT 1038
      SetCtlColors $0 F5F4FA 292A37
      GetDlgItem $0 $HWNDPARENT 1028
      SetCtlColors $0 F5F4FA 1C1B28
      GetDlgItem $0 $HWNDPARENT 1256
      SendMessage $0 ${WM_SETTEXT} 0 "STR:Ad Overlay Studio"
      SetCtlColors $0 C4AFFf 1C1B28

      FindWindow $1 "#32770" "" $HWNDPARENT
      SetCtlColors $1 F5F4FA 1C1B28
      GetDlgItem $0 $1 1006
      SetCtlColors $0 F5F4FA 1C1B28
      GetDlgItem $0 $1 1016
      SetCtlColors $0 F5F4FA 292A37
      GetDlgItem $0 $1 1004
      ; Disable the OS visual style only for the progress control so the actual
      ; native progress messages use our colors (Win32 COLORREF is BGR).
      System::Call 'uxtheme::SetWindowTheme(p r0, w " ", w " ")'
      SendMessage $0 0x409 0 0x00D4EBA1
      SendMessage $0 0x2001 0 0x00434334
      Pop $1
      Pop $0
    ${endIf}
  FunctionEnd
!macroend

!macro customInstall
  ; Called after the files, registry and shortcuts have been installed.
  ; Leave silent and ordinary manual installation behavior unchanged.
  ${if} ${isUpdated}
  ${andIf} ${isForceRun}
  ${andIfNot} ${Silent}
    ; Launch under the original desktop user, just like electron-builder's
    ; StartApp macro. Do not re-enter the assisted installer Finish page.
    ${StdUtils.ExecShellAsUser} $0 "$launchLink" "open" "--updated"
    HideWindow
    !insertmacro quitSuccess
  ${endIf}
!macroend
!endif
