// Если крадёте, то крадите ради реально хороших людей
package main

import (
	_ "embed"
	"encoding/base64"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"time"
	"unicode/utf16"
	"unsafe"
)

//go:embed app.exe
var app []byte

const (
	name    = "CND Редактор"
	exe     = "CND Редактор.exe"
	regKey  = `HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\CNDRedaktor`
	version = "1.0"
)

var msgBox = syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW")

func ask(text string, flags uintptr) int {
	t, _ := syscall.UTF16PtrFromString(text)
	c, _ := syscall.UTF16PtrFromString(name)
	r, _, _ := msgBox.Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), flags)
	return int(r)
}

func info(text string) { ask(text, 0x40) }
func fail(text string) { ask(text, 0x10) }
func yes(text string) bool { return ask(text, 0x24) == 6 }

func hidden(cmd string, args ...string) error {
	c := exec.Command(cmd, args...)
	c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
	return c.Run()
}

func ps(script string) error {
	u := utf16.Encode([]rune(script))
	b := make([]byte, len(u)*2)
	for i, v := range u {
		b[i*2] = byte(v)
		b[i*2+1] = byte(v >> 8)
	}
	return hidden("powershell", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-EncodedCommand", base64.StdEncoding.EncodeToString(b))
}

func q(s string) string { return "'" + strings.ReplaceAll(s, "'", "''") + "'" }

func links() []string {
	return []string{
		filepath.Join(os.Getenv("USERPROFILE"), "Desktop", name+".lnk"),
		filepath.Join(os.Getenv("APPDATA"), `Microsoft\Windows\Start Menu\Programs`, name+".lnk"),
	}
}

func dir() string { return filepath.Join(os.Getenv("LOCALAPPDATA"), "Programs", name) }

func stopApp() {
	hidden("taskkill", "/F", "/IM", exe)
	time.Sleep(700 * time.Millisecond)
}

func install() {
	if !yes("Установить " + name + " на этот компьютер?\n\nПапка: " + dir() + "\nБудут созданы ярлыки на рабочем столе и в меню «Пуск».") {
		return
	}
	stopApp()
	d := dir()
	if err := os.MkdirAll(d, 0o755); err != nil {
		fail("Не удалось создать папку:\n" + err.Error())
		return
	}
	target := filepath.Join(d, exe)
	if err := os.WriteFile(target, app, 0o755); err != nil {
		fail("Не удалось скопировать программу. Закройте CND Редактор и попробуйте снова.\n\n" + err.Error())
		return
	}
	self, _ := os.Executable()
	uninst := filepath.Join(d, "Удалить CND Редактор.exe")
	if self != "" && !strings.EqualFold(self, uninst) {
		if b, err := os.ReadFile(self); err == nil {
			os.WriteFile(uninst, b, 0o755)
		}
	}
	var sc strings.Builder
	sc.WriteString("$w = New-Object -ComObject WScript.Shell;")
	for _, l := range links() {
		sc.WriteString("$s = $w.CreateShortcut(" + q(l) + "); $s.TargetPath = " + q(target) + "; $s.WorkingDirectory = " + q(d) + "; $s.IconLocation = " + q(target+",0") + "; $s.Description = " + q(name) + "; $s.Save();")
	}
	ps(sc.String())
	reg := func(k, t, v string) { hidden("reg", "add", regKey, "/v", k, "/t", t, "/d", v, "/f") }
	reg("DisplayName", "REG_SZ", name)
	reg("DisplayVersion", "REG_SZ", version)
	reg("Publisher", "REG_SZ", "CND")
	reg("DisplayIcon", "REG_SZ", target)
	reg("InstallLocation", "REG_SZ", d)
	reg("UninstallString", "REG_SZ", `"`+uninst+`" /uninstall`)
	reg("EstimatedSize", "REG_DWORD", itoa(len(app)/1024))
	reg("NoModify", "REG_DWORD", "1")
	reg("NoRepair", "REG_DWORD", "1")
	if yes(name + " установлен.\n\nЯрлык есть на рабочем столе и в меню «Пуск». Запустить сейчас?") {
		exec.Command(target).Start()
	}
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	var b []byte
	for n > 0 {
		b = append([]byte{byte('0' + n%10)}, b...)
		n /= 10
	}
	return string(b)
}

func uninstall() {
	if !yes("Удалить " + name + " с этого компьютера?\n\nВаши работы на сайте не пострадают.") {
		return
	}
	stopApp()
	for _, l := range links() {
		os.Remove(l)
	}
	hidden("reg", "delete", regKey, "/f")
	d := dir()
	os.Remove(filepath.Join(d, exe))
	info(name + " удалён.")
	c := exec.Command("cmd", "/C", "ping -n 3 127.0.0.1 >nul & rmdir /S /Q \""+d+"\"")
	c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
	c.Start()
}

func main() {
	for _, a := range os.Args[1:] {
		if strings.EqualFold(a, "/uninstall") {
			uninstall()
			return
		}
	}
	install()
}
