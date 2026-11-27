/**
 * Leitura em voz alta com a Web Speech API (pt-BR).
 * Limitação conhecida: alguns Chromebooks escolares não têm voz em português instalada.
 * Plano B planejado: áudios pré-gravados (veja docs/ROADMAP.md).
 */
export class Voice {
  enabled = false;

  get supported(): boolean {
    return 'speechSynthesis' in window;
  }

  toggle(): boolean {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stop();
    return this.enabled;
  }

  /** Fala o texto se a voz estiver ligada, ou sempre quando `force` (clique em "Ouvir"). */
  speak(text: string, force = false): void {
    if (!(force || this.enabled) || !this.supported) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'pt-BR';
      u.rate = 0.95;
      speechSynthesis.speak(u);
    } catch {
      /* sem voz disponível: o texto continua na tela */
    }
  }

  stop(): void {
    if (this.supported) speechSynthesis.cancel();
  }
}
