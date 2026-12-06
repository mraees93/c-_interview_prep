# 🗄️ Database Architecture: Traditional Monolith vs. Modular Monolith

---

## 📊 Structural Comparison Matrix

| Architectural Attribute | Traditional Monolith (Single Chaos Kitchen) | Modular Monolith (Compartmentalised Kitchen Lot) |
| :--- | :--- | :--- |
| **Database Schema** | **Unified / Shared** (Everything dumped into the default `dbo` space). | **Strictly Isolated Schemas** (Dedicated boundaries like `identity.` and `billing.`). |
| **Cross-Domain Data Access** | **Direct Database Joins**. Any query can touch any table across the entire system. | **Forbidden at DB Level**. Cross-schema querying is blocked by architecture or DB permissions. |
| **Communication Mechanism** | Direct SQL `INNER JOIN` across unrelated domain tables. | **Public Interfaces / Service Windows** or in-memory domain events. |
| **The Production Trap** | **The Big Ball of Mud:** Changing a column in one table breaks multiple unrelated business logic modules. | **Boundary Leaks:** Over-exposing data models through public interfaces instead of clean DTOs. |

---

## 🚨 Code & Query Examples

### 1. Traditional Monolith (The Direct Join Trap)
In a traditional monolith, the billing logic reaches straight across the communal counter to grab user data. The C# database context contains all tables, allowing tight, dangerous coupling.

#### ❌ The Cross-Domain SQL Query:
```sql
-- The billing engine directly reads the identity tables. 
-- If the Identity team alters the User table structure, the Billing engine crashes.
SELECT 
    i.InvoiceId, 
    i.Amount, 
    u.EmailAddress, 
    u.CellNumber 
FROM dbo.Invoices i
INNER JOIN dbo.Users u ON i.UserId = u.UserId;
```

---

### 2. Modular Monolith (The Facade / Service Window Pattern)
In a modular monolith, the `Billing` module **cannot** directly query `identity` tables or instantiate `Identity` classes. It must request data through an in-memory `public` interface contract (the Service Window), while all domain entities and repositories stay locked behind `internal` boundaries.

#### 🛡️ The Database Layout (Schema Isolation):
Tables live inside the same database engine, but are strictly walled off into separate schemas:
*   `identity.Users` *(Owned exclusively by the Identity module)*
*   `billing.Invoices` *(Owned exclusively by the Billing module)*

---

#### 1️⃣ The Public Contract (Shared Facade Assembly)
*Visible to all modules. Contains only the interface contract and safe, read-only DTOs.*
```csharp
namespace LexisNexisWorkspace.Modules.Identity.Public;

// Immutable DTO: Exposes only safe contact fields (hides PasswordHash & internal flags)
public record UserContactDetailsDto(Guid UserId, string FullName, string EmailAddress);

public interface IIdentityModuleServiceWindow
{
    // The single front door (Facade) for other modules to request Identity data
    Task<UserContactDetailsDto?> GetContactDetailsAsync(Guid userId);
}
```

---

#### 2️⃣ The Provider Implementation (Identity Engine Assembly)
*Locked as `internal` so external modules cannot bypass the interface or touch `identity.Users`.*
```csharp
using LexisNexisWorkspace.Modules.Identity.Public;

namespace LexisNexisWorkspace.Modules.Identity.Engine;

// 🔒 'internal' enforces strict encapsulation—Billing cannot reference or 'new' this class
internal class IdentityModuleServiceWindow : IIdentityModuleServiceWindow
{
    private readonly IUserRepository _userRepository;
    private readonly ILogger _logger;

    public IdentityModuleServiceWindow(
        IUserRepository userRepository, 
        ILogger logger)
    {
        _userRepository = userRepository;
        _logger = logger;
    }

    public async Task<UserContactDetailsDto?> GetContactDetailsAsync(Guid userId)
    {
        // 1. Query Identity's private schema via its internal repository
        var userEntity = await _userRepository.GetByIdAsync(userId);

        if (userEntity is null)
        {
            _logger.LogWarning("User {UserId} not found during cross-module lookup.", userId);
            return null;
        }

        // 2. Map private entity to safe public DTO before crossing the module boundary
        return new UserContactDetailsDto(
            userEntity.Id, 
            \$"{userEntity.FirstName} {userEntity.LastName}", 
            userEntity.EmailAddress
        );
    }
}
```

---

#### 3️⃣ The Consumer (Billing Engine Assembly)
*Depends only on `Identity.Public`—completely decoupled from Identity's internal machinery.*
```csharp
using LexisNexisWorkspace.Modules.Identity.Public;

namespace LexisNexisWorkspace.Modules.Billing.Engine;

public class BillingProcessor
{
    private readonly IBillingRepository _billingRepository;
    private readonly IIdentityModuleServiceWindow _identityServiceWindow; // Injected Facade

    public BillingProcessor(
        IBillingRepository billingRepository, 
        IIdentityModuleServiceWindow identityServiceWindow)
    {
        _billingRepository = billingRepository;
        _identityServiceWindow = identityServiceWindow;
    }

    public async Task ProcessInvoiceAsync(Guid invoiceId)
    {
        // 1. Fetch invoice from Billing's own isolated schema table
        var invoice = await _billingRepository.GetByIdAsync(invoiceId);
        if (invoice is null) return;

        // 2. Step up to the Service Window to request client details safely
        var clientDetails = await _identityServiceWindow.GetContactDetailsAsync(invoice.UserId);
        if (clientDetails is null) return;

        // 3. Execute billing notification logic safely
        SendInvoiceEmail(clientDetails.EmailAddress, invoice.Amount);
    }
}
```
