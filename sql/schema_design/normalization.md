# Normalization Explained

Normalization is the process of organizing data in a db to eliminate redundancy. Think of breaking down a large complex table into smaller tables while maintaining data relationships. It enhances data integrity which ensures that data remains consistent and accurate.

normalization is essentially splitting a flat table into clean parent and child tables (using Primary and Foreign Keys) so each entity lives in one place without redundant data.

### Normal Forms

There are six primary normal forms, but in practice, most systems aim for the third normal form (3NF).

If the interviewer asks about normalization, they are usually testing if you know where to stop.

"We usually normalize to 3NF to ensure data integrity and avoid redundancy. Going further into 4NF or 5NF often makes the schema too complex and slows down performance due to the high number of joins required."


What is a "Non-Key Attribute"?

A non-key attribute (or non-prime attribute) is simply any column in a table that is NOT part of the Primary Key (or any Candidate Key).
Using your Orders table as a quick visual:
• Orders (OrderID, OrderDate, CustomerID, CustomerCity)
• Key Attribute: OrderID (the Primary Key).
• Non-Key Attributes: OrderDate, CustomerID, and CustomerCity (regular data columns describing the row).


How This Connects to Parent & Child Tables

When you normalize, you look at those non-key attributes and ask: "Does this column actually describe the Primary Key of this table, or does it describe something else?"
• OrderDate describes the OrderID ➔ Stays in the child table (Orders).
• CustomerCity describes CustomerID (another non-key attribute) ➔ Gets moved out into its own parent table (Customers), leaving only CustomerID behind as a Foreign Key pointer.


### 📐 Database Normalization (1NF – BCNF)

| Normal Form | Main Rule Enforced | Problem Solved | Simple Example (Bad → Fix) |
| :--- | :--- | :--- | :--- |
| **1NF (First)** | **Atomicity:** Each cell must contain a single, indivisible value; no repeating groups. | Eliminates multi-valued attributes and repeating columns. | **Bad:** `Items = "Book, Pen"` or `Item1, Item2` on `Orders`.<br>**Fix:** Split each item into its own row in `OrderItems`. |
| **2NF (Second)** | **Full Functional Dependency:** Every non-key column must depend on the *entire* primary key. | Removes partial dependencies (data depending on only part of a composite key). | **Bad:** On `OrderItems(OrderID, ProductID)`, `ProductName` only depends on `ProductID`.<br>**Fix:** Move `ProductName` to `Products`. |
| **3NF (Third)** | **No Transitive Dependency:** Non-key columns must depend *only* on the primary key, not on other non-key columns. | Eliminates indirect relationships that cause redundant updates. | **Bad:** On `Orders(OrderID)`, `CustomerCity` depends on `CustomerID`, not `OrderID`.<br>**Fix:** Move `CustomerCity` to `Customers`. |
| **BCNF (3.5NF)** | **Determinant is Superkey:** Every determinant in a functional dependency must be a candidate key. | Fixes anomalies in tables with multiple overlapping candidate keys. | **Bad:** `(StudentID, Subject) -> Teacher`, where each `Teacher` only teaches one `Subject` (`Teacher -> Subject`, yet `Teacher` isn't a key).<br>**Fix:** Split into `(StudentID, TeacherID)` and `(TeacherID, Subject)`. |

#### 🧠 The 10-Second Memory Trick
> *"Every non-key attribute must provide a fact about **the key** (1NF), **the whole key** (2NF), and **nothing but the key** (3NF)."*

---

### 🏗️ Schema Evolution: Before vs. After Normalization

#### ❌ Before Normalization (Unnormalized Flat Table)
* Everything is crammed into one table with repeating item columns and duplicated customer/product data.
```sql
-- RawOrders (OrderID, OrderDate, CustomerID, CustomerName, CustomerCity, Item1_ID, Item1_Name, Item1_Price, Item2_ID, Item2_Name, Item2_Price)
```

#### Step 1: Applying 1NF (Remove Repeating Groups)
* Split `Item1` and `Item2` out into separate rows in `OrderItems`.
```sql
-- Orders (OrderID, OrderDate, CustomerID, CustomerName, CustomerCity)
-- OrderItems (OrderID, ProductID, ProductName, Price, Quantity)
```

In OrderItems, OrderID (serves 2 roles) its a Foreign Key pointing back to Orders(OrderID), and it is half of the Composite Primary Key (OrderID, ProductID).

---

#### Step 2: Applying 2NF (Remove Partial Dependencies)
* On `OrderItems`, `ProductName` and `Price` depend only on `ProductID` (not the full composite key `OrderID + ProductID`), so move them to `Products`.
```sql
-- Orders (OrderID, OrderDate, CustomerID, CustomerName, CustomerCity)
-- OrderItems (OrderID, ProductID, Quantity)
-- Products (ProductID, ProductName, Price)
```

**Strictly for 2NF normalization:** You only move columns that already existed in the unnormalized table (ProductName and Price) into Products. Because Quantity in OrderItems represents the order line-item quantity, it depends on both (OrderID, ProductID) together—so it stays in OrderItems.

**In a real production schema:** Adding StockQuantity to Products is completely valid and common—just name them distinctly (StockQuantity on Products vs. OrderQuantity or Quantity on OrderItems) so there is no ambiguity during a panel walkthrough.

```sql
-- Orders (OrderID [PK], OrderDate, CustomerID, CustomerName, CustomerCity)
-- OrderItems (OrderID [PK, FK], ProductID [PK, FK], OrderQuantity)
-- Products (ProductID [PK], ProductName, Price, StockQuantity)
```

* **Q: `ProjectAssignments (EmployeeID, ProjectID, EmployeeName, HoursWorked)` has composite PK `(EmployeeID, ProjectID)`. Which normal form does it violate, and how do you fix it?**
  * **A:** It violates **2NF (Second Normal Form)** due to a partial dependency—`EmployeeName` depends only on `EmployeeID` rather than the entire composite key. Fix it by splitting into `Employees (EmployeeID [PK], EmployeeName)` and `ProjectAssignments (EmployeeID [PK, FK], ProjectID [PK, FK], HoursWorked)` because `HoursWorked` depends on the entire composite key `EmployeeID` and `ProjectID`.


#### ✅ Step 3: Applying 3NF (Final Normalized Schema — Remove Transitive Dependencies)
* On `Orders`, `CustomerName` and `CustomerCity` depend on `CustomerID` (not `OrderID`), so move them to `Customers`.
```sql
-- Customers (CustomerID, CustomerName, CustomerCity)
-- Orders (OrderID, OrderDate, CustomerID)
-- Products (ProductID, ProductName, Price)
-- OrderItems (OrderID, ProductID, Quantity)
```

* **Q: `Lawyers (LawyerID, FullName, DeptID, DeptName, Region)` has PK `LawyerID`. Which normal form does it violate, and how do you fix it?**
  * **A:** It violates **3NF (Third Normal Form)** due to a transitive dependency—`DeptName` and `Region` depend on `DeptID` (a non-key attribute) rather than directly on the primary key `LawyerID`. Fix it by splitting into `Departments (DeptID [PK], DeptName, Region)` and `Lawyers (LawyerID [PK], FullName, DeptID [FK])`.


---

# Relational Database Relationships: Analogies & Structures

This guide details how One-to-Many and Many-to-Many relationships are structured in a production relational database, using clear analogies, table mappings, and SQL definitions.

---

## 1. The One-to-Many (1:M) Relationship

### The Analogy: The Court & Case Files
Think of a **High Court Room** and **Legal Case Files**. 
* A specific Court Room can host **many** different Case Files over a month.
* However, a single, specific Case File can only belong to **one** primary Court Room at any given time to avoid jurisdictional conflicts.

### The Database Structure
In a One-to-Many relationship, the unique primary key of the "One" side is placed as a **Foreign Key** inside the "Many" side table.

```sql
-- The "One" Side Table
CREATE TABLE CourtRooms (
    CourtRoomId INT IDENTITY(1,1) PRIMARY KEY, -- Primary Key
    RoomNumber VARCHAR(10) NOT NULL,
    FloorNumber INT NOT NULL
);

-- The "Many" Side Table
CREATE TABLE CaseFiles (
    CaseId INT IDENTITY(1,1) PRIMARY KEY,
    Title VARCHAR(250) NOT NULL,
    DateFiled DATE NOT NULL,
    
    -- FOREIGN KEY POINTING TO THE "ONE" SIDE
    -- Every Case File belongs to exactly ONE Court Room.
    -- Multiple Case Files can reference the exact same CourtRoomId.
    CourtRoomId INT NOT NULL, 
    
    CONSTRAINT FK_CaseFiles_CourtRooms FOREIGN KEY (CourtRoomId) 
        REFERENCES CourtRooms(CourtRoomId)
);
```

---

## 2. The Many-to-Many (M:N) Relationship

### The Analogy: Judges & Legal Statutes
Think of **Judges** and **Legal Statutes** (Acts of Parliament).
* A single Judge will cite and interpret **many** different Statutes throughout their career.
* A single Legal Statute can be cited and interpreted by **many** different Judges across separate legal judgments.
* *The Data Intersection:* We cannot place a foreign key directly in either table without breaking normalization rules (1NF atomicity). We also want to track *why* a specific judge used a specific statute (e.g., the date of citation).

### The Database Structure
To resolve a Many-to-Many relationship, you must implement a **Junction (Bridge) Table** that breaks the architecture down into two clean, back-to-back One-to-Many relationships.

```sql
-- Entity Table 1 (The first "Many" target)
CREATE TABLE Judges (
    JudgeId INT IDENTITY(1,1) PRIMARY KEY, -- Primary Key
    FullName VARCHAR(150) NOT NULL,
    AppointmentYear INT NOT NULL
);

-- Entity Table 2 (The second "Many" target)
CREATE TABLE Statutes (
    StatuteId INT IDENTITY(1,1) PRIMARY KEY, -- Primary Key
    StatuteCode VARCHAR(50) NOT NULL, -- e.g., "Act 108 of 1996"
    OfficialTitle VARCHAR(250) NOT NULL
);

-- The Junction Table (Resolves the Many-to-Many architecture)
CREATE TABLE JudgeStatuteCitations (
    JudgeId INT NOT NULL,
    StatuteId INT NOT NULL,
    CitationDate DATETIME NOT NULL DEFAULT GETDATE(), -- Relationship Metadata
    ParagraphReference VARCHAR(50) NOT NULL,          -- Relationship Metadata
    
    -- COMPOSITE PRIMARY KEY
    -- Enforces that a specific Judge can map to a specific Statute, 
    -- but blocks identical duplicate active mappings to maintain 2NF integrity.
    CONSTRAINT PK_JudgeStatuteCitations PRIMARY KEY (JudgeId, StatuteId),
    
    -- TWO FOREIGN KEYS POINTING BACK TO THE ENTITY TABLES
    -- This turns the M:N layout into two clean 1:M relationships under the hood.
    CONSTRAINT FK_Citations_Judges FOREIGN KEY (JudgeId) REFERENCES Judges(JudgeId),
    CONSTRAINT FK_Citations_Statutes FOREIGN KEY (StatuteId) REFERENCES Statutes(StatuteId)
);
```

* **Composite PK Ordering on Junction Tables:**
  * **Leading Column = Most Queried:** Put the most frequently filtered/joined column first (e.g., `(JudgeId, StatuteId)` for `WHERE JudgeId = ?`).
  * **Reverse Lookup = Secondary Index:** Add a non-clustered index on the second column (`StatuteId`); it automatically includes the clustered key (`JudgeId`) as its pointer, acting as a free covering index.
  * **High-Write Tie-Breaker:** If both directions are queried equally, lead with the most sequential column (or use a surrogate `IDENTITY` PK) to prevent B-Tree page splits.

---

### 🚀 When to Use Denormalization

* **Read-Heavy Architectures:** Use when read volumes vastly outnumber write operations (e.g., 95:5 read-to-write ratio).
* **High-Scale NoSQL Systems:** Mandatory in Document or Key-Value stores to avoid complex, distributed runtime application joins.
* **Heavy Aggregations:** Use when queries constantly compute expensive runtime metrics like `SUM()`, `AVG()`, or `COUNT()` over millions of rows.
* **Reporting & OLAP Warehouses:** Standard practice in data warehouses (Star/Snowflake schemas) to build rapid-fire dashboard reporting layers.
* **Complex Multi-Table Joins:** Apply when a critical user path requires joining 5+ large tables, crippling application response times.
* **Historical Snapshots:** Use to lock in point-in-time facts (e.g., saving the exact price and address on an `Invoice` table, even if the product price or user profile changes later).


### ⚠️ Production Traps & Trade-offs of Denormalization

* **Write Amplification:** A single user update (e.g., changing a username) forces the system to fire hundreds of background writes to sync duplicate data across other tables.
* **Eventual Consistency Lag:** Because data isn't updated in one central spot, different screens in your application will show mismatched data until background sync jobs catch up.
* **Data Corruption & Drift:** If a worker thread fails or an update query crashes halfway through, your duplicated records will become permanently out of sync.
* **Massive Storage Bloat:** Storing text strings like `CustomerName` or `ItemTitle` thousands of times instead of a simple 4-byte `INT` foreign key causes database file sizes to skyrocket.
* **Loss of Single Source of Truth:** Debugging data anomalies becomes incredibly difficult because you can no longer tell which record holds the definitive, accurate value.
* **Code Complexity Overhead:** Your application code becomes highly complex, requiring transactional hooks, message queues, or event-driven pipelines just to keep disparate tables mirrored.
