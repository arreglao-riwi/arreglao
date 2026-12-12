// Convención de commits del equipo (ver docs/GIT_WORKFLOW.md):
//   <tipo>(<area>): <descripción breve en imperativo, en inglés>
// Ejemplo: feat(back): implement user registration use case

const NON_ENGLISH_CHARACTERS = /[áéíóúüñ¿¡]/i;

export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        // commitlint no detecta idiomas: esta regla solo rechaza caracteres
        // propios del español (tildes, ñ, ¿, ¡) como aproximación.
        'english-only': ({ header, body, footer }) => {
          const message = [header, body, footer].filter(Boolean).join('\n');
          return [
            !NON_ENGLISH_CHARACTERS.test(message),
            'el mensaje debe estar en inglés (sin tildes, ñ, ¿ ni ¡)',
          ];
        },
      },
    },
  ],
  rules: {
    'type-enum': [2, 'always', ['feat', 'fix', 'docs', 'refactor', 'chore', 'test']],
    'scope-enum': [2, 'always', ['back', 'front', 'db', 'ai', 'scrum', 'repo']],
    'scope-empty': [2, 'never'],
    'english-only': [2, 'always'],
  },
};
