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
