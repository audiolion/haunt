import { HauntingContext } from '../../types';

export function pickRandom<T>(pool: T[]): T {
  return pool[Math.floor(Math.random() * pool.length)];
}

export function formatMessage(template: string, context: HauntingContext): string {
  return template
    .replace(/\{target\}/g, `<@${context.target}>`)
    .replace(/\{invoker\}/g, `<@${context.invoker}>`)
    .replace(/\{pr_url\}/g, context.pr_url)
    .replace(/\{pr_number\}/g, `<${context.pr_url}|#${context.pr_number}>`)
    .replace(/\{tier_name\}/g, context.tier_name)
    .replace(/\{tier_emoji\}/g, context.tier_emoji)
    .replace(/\{elapsed\}/g, context.elapsed);
}
