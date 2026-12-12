package config

import (
	"errors"
	"fmt"
	"log/slog"
)

const (
	VarEndereco = "API_ENDERECO"
	VarNivelLog = "API_NIVEL_LOG"
)

type Config struct {
	Endereco string
	NivelLog slog.Level
}

func Carregar(buscar func(string) (string, bool)) (Config, error) {
	var cfg Config
	var erros []error

	cfg.Endereco, _ = buscar(VarEndereco)
	if cfg.Endereco == "" {
		erros = append(erros, fmt.Errorf("falta a variável obrigatória %s", VarEndereco))
	}
	if nivel, _ := buscar(VarNivelLog); nivel != "" {
		if err := cfg.NivelLog.UnmarshalText([]byte(nivel)); err != nil {
			erros = append(erros, fmt.Errorf("a variável %s deve ser debug, info, warn ou error", VarNivelLog))
		}
	}
	return cfg, errors.Join(erros...)
}
