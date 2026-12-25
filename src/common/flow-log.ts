// Prints one line per stage so the order of the NestJS request lifecycle is visible in the terminal.
export const flow = (stage: string, text: string) => console.log(`${stage.padEnd(20)} ${text}`);
