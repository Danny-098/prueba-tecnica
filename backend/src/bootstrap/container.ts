// src/bootstrap/container.ts

type Token<T> = new (...args: never[]) => T;
type Factory<T> = () => T;

export class Container {
  private readonly factories = new Map<Token<unknown>, Factory<unknown>>();
  private readonly instances = new Map<Token<unknown>, unknown>();

  public register<T>(token: Token<T>, factory: Factory<T>): void {
    this.factories.set(token, factory);
  }

  public resolve<T>(token: Token<T>): T {
    const instance = this.instances.get(token);

    if (instance) {
      return instance as T;
    }

    const factory = this.factories.get(token);

    if (!factory) {
      throw new Error(`${token.name} is not registered in the container.`);
    }

    const created = factory() as T;

    this.instances.set(token, created);

    return created;
  }
}

export const container = new Container();
