BASICS:

Whats JSX and TSX?

It allows devs to write HTML-like syntax in JS or TS files.

---

What is mount and re-render?

"render" is when React calls your component function to calculate what the UI should look like—both on initial load (mount) and whenever state or props update (re-render)

---

Why use a functional component? And what's a hook?

Simplicity. Readability. Modern code practices especially with the use of hooks.

Hooks allow devs to hook into state and lifecycle methods.

---

Whats the 3 rules of hooks?

1. Hooks can only be called inside functional components.

2. Hooks can only be called at the top level of components.

3. Hooks cannot be conditional.

---

What's the lifecycle of react components?

Each component has a lifecycle consisting of 3 main stages:

1. Mounting - means adding elements in the DOM.

2. Updating - whenever there's a change in the components state or props.

3. Unmounting - when a component is removed from the DOM.

---

How does React handle view updates under the hood?

React updates a lightweight copy of the real DOM in memory first, uses a diffing algorithm then patches the altered elements in the real UI tree.

---

CONCEPTS EXPLAINED:

props vs state

Props (or inputs) are external and immutable, they are any data passed down from parent component. The child component is forbidden from changing it directly
State is internal and mutable, it's data owned and changed by the component itself (e.g searchTerm)

```javascript

```

```javascript

```

### 📊 Local State vs. Props Architecture Matrix

| Capability | React Paradigm | Modern Angular Paradigm (22+) |
| :--- | :--- | :--- |
| **Local State** | `useState('initial')` | `signal('initial')` |
| **Updating State** | `setState('new')` | `mySignal.set('new')` or `.update()` |
| **Receiving Props** | Functional Arguments: `function Child({ item })` | The **`input()`** signal primitive |
| **Reading Props** | Read directly as raw value: `{item.name}` | Read reactive value as getter: `{{ item().name }}` |
| **Required Props** | Enforced manually via TypeScript interface contracts | Enforced natively by compiler rules: `input.required()` |

---

useEffect() VS effect()

The useEffect Hook allows you to perform side effects in your components.

Some examples of side effects are: fetching data, directly updating the DOM, and timers.

```javascript

    // code runs on every render
    useEffect(() => {
        console.log('Trigger 1');
    });

    constructor() {  
        afterEveryRender(() => {
            console.log('Trigger 1'); // angular isolates state changes from DOM painting
        })
    }



    // code runs only on the first render
    useEffect(() => {
        console.log('Trigger 2');
    }, []);

    constructor() {
        effect(() => {
            console.log('Trigger 2');
        })
    }



    // runs on first render and any time a dependency changes 
    useEffect(() => {
        
    }, [prop, state])

    constructor() {
        effect(() => {
            const currentProp = this.myPropInput();
            const currentState = this.myLocalState();

            console.log(`Trigger 3: Values shifted to: ${currentProp}, ${currentState}`);
        })
    }
```

### 💡 The Effect Dependency & Trigger Matrix

| Desired Trigger | React Syntax | Angular Syntax |
| :--- | :--- | :--- |
| **Once on Mount** | `useEffect(fn, [])` | Place `effect(fn)` in constructor with **no signals read**. |
| **On Value Change** | `useEffect(fn, [value])` | Place `effect(fn)` in constructor and **execute `value()` inside it**. |
| **On Any Change** | `useEffect(fn)` | *Not applicable.* Angular only re-runs if a **tracked dependency signal explicitly changes**. |

---

### UseMemo:

To improve performance it only runs when one of its dependencies update and it can be used to keep resource intensive functions from unecessary running.

useMemo returns a memoized value.

Explanation:
When you type "comedy", useMemo filters the array and stores that exact filtered comedy list in memory.

• If another state changes (e.g., you toggle a dark-mode button, open a modal, or click an unrelated counter), the component re-renders, sees that data, genreSearchTerm ("comedy"), and currentSort haven't changed, and immediately hands back that stored comedy array from memory without looping through the movies again.
• If genreSearchTerm changes (e.g., you type "action"), or data / currentSort changes, useMemo discards the old comedy list, runs the filter/sort again, and overwrites memory with the new action results.

(Note: useMemo only stores the single most recent result—it does not keep a history of past searches, so typing "comedy" -> "action" -> "comedy" will recalculate "comedy" again).


### useCallback:

useCallback returns a memoized function.

The useCallback Hook is used to memoize a callback function.

Memoizing a function means caching the result of a function so that it does not need to be recalculated.

The useCallback function only re-executes when one of its dependencies changes value.

This allows us to isolate resource intensive functions so that they will not automatically run on every render.


Explanation:
Every time a React component re-renders, any normal function written inside it (const handleClick = () => { ... }) is created from scratch with a brand-new memory address.

• Without useCallback: Even if the function's code didn't change, its memory address changed (oldFunc !== newFunc). If you pass that function as a prop to a child component wrapped in React.memo, the child thinks it received a brand-new prop and re-renders unnecessarily.

• With useCallback: React stores the exact same function instance in memory across renders (oldFunc === newFunc). The child component sees the exact same memory pointer and skips re-rendering until a dependency in useCallback's array changes.


---

### useContext:

React Context is a way to manage state globally. It can be used together with the useState Hook to share state between deeply nested components more easily than with useState alone. 
We can use useContext to avoid prop drilling (pass the state as "props" through each nested component). Prop drilling makes components brittle and hard to unit test.

### useRef:

The useRef Hook allows you to persist values between renders.

It can be used to store a mutable value that does not cause a re-render when updated.

It can be used to access a DOM element directly.

### Q17: What is the difference between `useRef` and `useState` when tracking component data?
**A:** Both `useState` and `useRef` persist data across component re-renders (unlike a standard `let` variable inside the component body, which resets on every render), but they differ in **re-rendering** and **timing**:
* **Re-rendering:** Updating `useState` triggers a UI re-render; mutating `ref.current` does **not** trigger a re-render.
* **Timing:** `useRef` updates **synchronously**—changing `ref.current = newValue` updates the value immediately on the very next line of code. `useState` updates **asynchronously**—calling `setState` schedules an update for the next render cycle, so the current event handler still sees the old render's snapshot.

---


### Why AbortController Matters in Production?

• Prevents Race Conditions: Guarantees a slow response from an older search query or page click never arrives late and overwrites newer data on screen.
• Prevents Memory Leaks & Extra Bandwidth: Stops the browser from parsing huge JSON payloads for components the user has already navigated away from.


Raw useEffect (Intermediates / Live-Coding Interviews)

• Best Practice: Always use AbortController + signal: controller.signal for GET requests inside useEffect.
• Why: It is built natively into all modern browsers (zero extra dependencies) and proves to interviewers you know how to prevent race conditions and memory leaks.

*Note:* Libraries like TanStack Query (React Query) or RTK Query handle AbortController signals, caching, retries, and deduplication automatically under the hood.


When You Might Skip AbortController?

• Mutations (POST / PUT / DELETE): You generally do not abort a form submission or payment request just because a user navigated away, as the backend may have already started processing the transaction.
• Simple Boolean Flag (let ignore = false): If you only care about ignoring stale UI updates and don't care about saving network bandwidth, a simple boolean cleanup flag inside useEffect achieves the same race-condition safety with slightly less try/catch boilerplate.
