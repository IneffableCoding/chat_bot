export interface BotConfig {
  welcomeMessage: string;
  scenarios: {
    [key: string]: {
      keywords: string[];
      response: string;
      options?: Array<{
        id: string;
        text: string;
        nextScenario?: string;
      }>;
    };
  };
  defaultResponse: string;
  fallbackResponse: string;
}

export class ChatBot {
  private config: BotConfig;
  private userContext: Map<string, string> = new Map();

  constructor(config: BotConfig) {
    this.config = config;
  }

  getWelcomeMessage(): string {
    return this.config.welcomeMessage;
  }

  processMessage(text: string, userId?: string): { text: string; options?: Array<{ id: string; text: string }> } {
    const normalizedText = text.toLowerCase().trim();
    const contextKey = userId || 'default';

    console.log('Обработка сообщения:', text, 'для пользователя:', contextKey);
    console.log('Текущий контекст:', this.userContext.get(contextKey));

    // Проверяем сценарии по ключевым словам
    for (const [scenarioId, scenario] of Object.entries(this.config.scenarios)) {
      const matches = scenario.keywords.some(keyword => {
        const keywordLower = keyword.toLowerCase();
        // Проверяем точное совпадение или вхождение в слово
        return normalizedText === keywordLower || 
               normalizedText.includes(keywordLower) ||
               normalizedText.split(/\s+/).some(word => word === keywordLower || word.startsWith(keywordLower));
      });

      if (matches) {
        console.log('Найден сценарий:', scenarioId);
        this.userContext.set(contextKey, scenarioId);
        return {
          text: scenario.response,
          options: scenario.options?.map(opt => ({ id: opt.id, text: opt.text }))
        };
      }
    }

    // Если есть контекст, проверяем опции текущего сценария
    const currentScenario = this.userContext.get(contextKey);
    if (currentScenario && this.config.scenarios[currentScenario]) {
      const scenario = this.config.scenarios[currentScenario];
      const matchedOption = scenario.options?.find(opt => 
        normalizedText.includes(opt.text.toLowerCase())
      );

      if (matchedOption && matchedOption.nextScenario) {
        const nextScenario = this.config.scenarios[matchedOption.nextScenario];
        if (nextScenario) {
          this.userContext.set(contextKey, matchedOption.nextScenario);
          return {
            text: nextScenario.response,
            options: nextScenario.options?.map(opt => ({ id: opt.id, text: opt.text }))
          };
        }
      }
    }

    // Возвращаем дефолтный ответ
    return {
      text: this.config.defaultResponse,
      options: this.getMainMenuOptions()
    };
  }

  processOption(optionId: string, userId?: string): { text: string; options?: Array<{ id: string; text: string }> } {
    const contextKey = userId || 'default';
    const currentScenario = this.userContext.get(contextKey);

    if (currentScenario && this.config.scenarios[currentScenario]) {
      const scenario = this.config.scenarios[currentScenario];
      const option = scenario.options?.find(opt => opt.id === optionId);

      if (option && option.nextScenario) {
        const nextScenario = this.config.scenarios[option.nextScenario];
        if (nextScenario) {
          this.userContext.set(contextKey, option.nextScenario);
          return {
            text: nextScenario.response,
            options: nextScenario.options?.map(opt => ({ id: opt.id, text: opt.text }))
          };
        }
      }
    }

    return {
      text: this.config.fallbackResponse,
      options: this.getMainMenuOptions()
    };
  }

  private getMainMenuOptions(): Array<{ id: string; text: string }> {
    return [
      { id: 'help', text: 'Помощь' },
      { id: 'courses', text: 'Курсы' },
      { id: 'payment', text: 'Оплата' },
      { id: 'support', text: 'Связаться с поддержкой' }
    ];
  }
}

