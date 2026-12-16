; Update-only customization for the pinned electron-builder NSIS assisted installer.
; A manually launched installer keeps its existing installation choices and Finish page.
!ifndef BUILD_UNINSTALLER
!define STUDIO_UPDATE_BANNER "${__FILEDIR__}\update-banner.bmp"
Var StudioBrandControl
Var StudioBrandBitmap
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
      Call StudioBrandHeader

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
      SendMessage $0 ${WM_SETTEXT} 0 "STR:Installing update... Studio will reopen automatically."
      GetDlgItem $0 $1 1016
      SetCtlColors $0 F5F4FA 292A37
      GetDlgItem $0 $1 1004
      ; Disable the OS visual style only for the progress control so the actual
      ; native progress messages use our colors (Win32 COLORREF is BGR).
      System::Call 'uxtheme::SetWindowTheme(p r0, w " ", w " ")'
      SendMessage $0 0x409 0 0x00D4EBA1
      SendMessage $0 0x2001 0 0x00434334

      ; Keep real error dialogs available, but remove wizard controls from
      ; the normal update progress page. Fit the window to the bar at its
      ; current DPI, rather than assuming fixed pixel dimensions.
      Push $2
      Push $3
      Push $4
      Push $5
      Push $6
      Push $7
      System::Call '*(i,i,i,i) p.r2'
      System::Call 'user32::GetWindowRect(p r0,p r2)'
      System::Call '*$2(i.r3,i.r4,i.r5,i.r6)'
      System::Free $2
      Push $6
      System::Call '*(i,i,i,i) p.r2'
      System::Call 'user32::GetWindowRect(p $HWNDPARENT,p r2)'
      System::Call '*$2(i.r3,i.r4,i.r5,i.r6)'
      System::Free $2
      Pop $7
      ; Existing window width and progress-bottom relative to window top.
      IntOp $5 $5 - $3
      IntOp $7 $7 - $4
      ; Preserve bottom padding proportional to the original window height.
      IntOp $6 $6 - $4
      IntOp $6 $6 / 15
      IntOp $7 $7 + $6
      GetDlgItem $0 $HWNDPARENT 1
      ShowWindow $0 0
      GetDlgItem $0 $HWNDPARENT 2
      ShowWindow $0 0
      GetDlgItem $0 $HWNDPARENT 3
      ShowWindow $0 0
      GetDlgItem $0 $HWNDPARENT 1256
      ShowWindow $0 0
      GetDlgItem $0 $HWNDPARENT 1028
      ShowWindow $0 0
      GetDlgItem $0 $HWNDPARENT 1035
      ShowWindow $0 0
      System::Call 'user32::GetSystemMenu(p $HWNDPARENT, i 0) p.r0'
      System::Call 'user32::EnableMenuItem(p r0, i 0xF060, i 1)'
      System::Call 'user32::DrawMenuBar(p $HWNDPARENT)'
      System::Call 'user32::SetWindowPos(p $HWNDPARENT,p 0,i 0,i 0,i r5,i r7,i 0x16)'
      Pop $7
      Pop $6
      Pop $5
      Pop $4
      Pop $3
      Pop $2
      Pop $1
      Pop $0
    ${endIf}
  FunctionEnd
!macroend

 ; Replace the standard header only on the update progress page.
 ; Measure the native MUI header in its current DPI, then load the bitmap
 ; at that size. If loading fails the original accessible text remains.
 Function StudioBrandHeader
   StrCmp $StudioBrandControl "" 0 studioBrandDone
   Push $0
   Push $1
   Push $2
   Push $3
   Push $4
   Push $5
   Push $6
   Push $7
   InitPluginsDir
   File "/oname=$PLUGINSDIR\studio-update-banner.bmp" "${STUDIO_UPDATE_BANNER}"
   GetDlgItem $0 $HWNDPARENT 1034
   StrCmp $0 0 studioBrandRestore
   System::Call '*(i,i,i,i) p.r2'
   System::Call 'user32::GetWindowRect(p r0,p r2)i.r1'
   ${If} $1 != 0
     System::Call 'user32::MapWindowPoints(p 0,p $HWNDPARENT,p r2,i 2)'
     System::Call '*$2(i.r3,i.r4,i.r5,i.r6)'
     IntOp $5 $5 - $3
     IntOp $6 $6 - $4
     System::Call 'user32::LoadImageW(p 0,w "$PLUGINSDIR\studio-update-banner.bmp",i 0,i r5,i r6,i 0x10)p.r7'
     ${If} $7 != 0
       System::Call 'user32::CreateWindowExW(i 0,w "STATIC",w "Ad Overlay Studio",i 0x5000000E,i r3,i r4,i r5,i r6,p $HWNDPARENT,p 0,p 0,p 0)p.r1'
       ${If} $1 != 0
         StrCpy $StudioBrandControl $1
         StrCpy $StudioBrandBitmap $7
         SendMessage $1 0x0172 0 $7
         System::Call 'user32::SetWindowPos(p r1,p 0,i r3,i r4,i r5,i r6,i 0x10)'
         GetDlgItem $0 $HWNDPARENT 1037
         ShowWindow $0 0
         GetDlgItem $0 $HWNDPARENT 1038
         ShowWindow $0 0
       ${Else}
         System::Call 'gdi32::DeleteObject(p r7)'
       ${EndIf}
     ${EndIf}
   ${EndIf}
   System::Free $2
 studioBrandRestore:
   Pop $7
   Pop $6
   Pop $5
   Pop $4
   Pop $3
   Pop $2
   Pop $1
   Pop $0
 studioBrandDone:
 FunctionEnd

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
