High level classes shouldnt depend on low level classes. They should depend on abstraction

Abstractions are abstract classes and interfaces.

DIP applies to Services, not Data: Use Dependency Injection (interfaces) for classes that do external work (repositories, API clients, loggers), and freely use new for classes that hold data (Entities, DTOs, Records, Lists).

Dependency inversion is the strategy of depending on abstract classes and interfaces rather than concrete classes. 

newing up a concrete child class inside a parent class’s fields or constructor is the absolute textbook violation of the Dependency Inversion Principle

To satisfy DIP, I move the dependency out of the high-level module. Instead of the high-level class 'newing up' a specific low-level tool, I define an Interface (the contract). I then Inject that interface into the high-level class's constructor.
This creates a buffer zone. Now, I can change or swap the low-level implementation (e.g., switching from SQL to a Web API) without needing to modify or re-test the high-level business logic. The two modules are no longer 'glued' together; they are both connected to a stable abstraction.

If you want to prove you've mastered DIP, mention these three things together:
Abstractions: High-level and low-level modules both depend on interfaces.
DI Container: You use .NET Core’s built-in IServiceCollection to manage these.
Mocking: You use libraries like Moq or NSubstitute in your Unit Tests to take advantage of these inverted dependencies.

When to Use an Abstract Class for DIP:
While interfaces are the default choice for DIP, an abstract class is actually the better choice if your abstraction needs to enforce shared state or reusable logic across all implementations.

TODO: 
Code with abstract class