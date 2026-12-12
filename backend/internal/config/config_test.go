package config

import (
	"log/slog"
	"strings"
	"testing"
)

func ambiente(valores map[string]string) func(string) (string, bool) {
	return func(nome string) (string, bool) {
		valor, existe := valores[nome]
		return valor, existe
	}
}

func TestCarregar(t *testing.T) {
	cfg, err := Carregar(ambiente(map[string]string{VarEndereco: "127.0.0.1:8080", VarNivelLog: "debug"}))
	if err != nil {
		t.Fatal(err)
	}
	if cfg.Endereco != "127.0.0.1:8080" || cfg.NivelLog != slog.LevelDebug {
		t.Fatalf("configuração inesperada: %+v", cfg)
	}
}

func TestCarregarUsaInfoQuandoNaoHaNivel(t *testing.T) {
	cfg, err := Carregar(ambiente(map[string]string{VarEndereco: ":8080"}))
	if err != nil {
		t.Fatal(err)
	}
	if cfg.NivelLog != slog.LevelInfo {
		t.Fatalf("nível = %v, esperado info", cfg.NivelLog)
	}
}

func TestCarregarDizOQueEstaErradoSemMostrarValores(t *testing.T) {
	for nome, valores := range map[string]map[string]string{
		"ausente": {VarNivelLog: "valor-secreto"},
		"vazia":   {VarEndereco: "", VarNivelLog: "valor-secreto"},
	} {
		t.Run(nome, func(t *testing.T) {
			_, err := Carregar(ambiente(valores))
			if err == nil {
				t.Fatal("esperava erro")
			}
			for _, variavel := range []string{VarEndereco, VarNivelLog} {
				if !strings.Contains(err.Error(), variavel) {
					t.Errorf("o erro não cita %s: %v", variavel, err)
				}
			}
			if strings.Contains(err.Error(), "valor-secreto") {
				t.Errorf("o erro mostra o valor: %v", err)
			}
		})
	}
}
