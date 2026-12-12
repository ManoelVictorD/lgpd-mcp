import { z } from "zod";

/**
 * Mensagens de validação em pt-BR (auditoria 12/12): sem isto, o zod
 * devolve "Invalid input: expected string, received number" para o
 * chamador, vazando inglês numa API toda em português. Importado por
 * tool-handler.ts, que todas as tools e os dois transportes carregam
 * antes de qualquer parse.
 */
z.config(z.locales.ptBR());
