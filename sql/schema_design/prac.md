-- RawOrders (OrderID, OrderDate, CustomerID, CustomerName, CustomerCity, Item1_ID, Item1_Name, Item1_Price, Item2_ID, Item2_Name, Item2_Price)


1NF (remove repeating groups - "every non-key column must depend on the primary key") :

Orders (OrderID, OrderDate, CustomerID, CustomerName, CustomerCity)
OrderItems (OrderID, productID, ProductName, Price, Quantity)


2NF (Remove partial dependencies (dependencies depending on a composite key) - "the whole primary key") :

Orders (OrderID, OrderDate, CustomerID, CustomerName, CustomerCity)
OrderItems (OrderID, ProductID, Quantity)
Products (ProductID, ProductName, Price, StockQuantity)


3NF (Remove transitive dependencies (dependencies depending on non-key columns) - "and nothing but the primary key")

Customers (CustomerID, CustomerName, CustomerCity)
Orders (OrderID, OrderDate, CustomerID)
OrderItems (OrderID, ProductID, Quantity)
Products (ProductID, ProductName, Price, StockQuantity)
