import * as React from 'react';
import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react';

export default function PostData () {
    const [name, setName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [number, setNumber] = useState<number>();
    
    const [countState, setCountState] = useState<number>(0);
    const countRef = useRef<number>(0);

    const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
        setName(e.target.value);
    }

    const handleEmailChange = (e: ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value);
    }

    const handleNumberChange = (e: ChangeEvent<HTMLInputElement>) => {
        setNumber(Number(e.target.value));
    }

    const handleSubmitForm = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        alert(`${name}, ${email}, ${number}`);
    }

    const handleClick = () => {
      setCountState(prev => prev + 1)
      countRef.current = countRef.current + 1;

      console.log("Count state right now", countState);
      console.log("Ref right now", countRef.current);
    }

    // Note: Understanding that event handlers see the old render's snapshot, while useEffect and JSX see the new render's snapshot, 
    // is one of the best mental models to have for a React interview
    useEffect(() => {
      console.log('Screen just updated with state:', countState);
    }, [countState]);

  return (
    <div>
      <form onSubmit = {handleSubmitForm}>
      <label>Enter your name:
        <input
          type="text" 
          required
          value={name}
          onChange={handleNameChange}
        />
      </label>
      <p>Current value: {name}</p>

      <label>Enter your email:
        <input
          type="email" 
          required
          value={email}
          onChange={handleEmailChange}
        />
      </label>
      <p>Current value: {email}</p>

      <label>Enter your number:
        <input
          type="number" 
          required
          value={number}
          onChange={handleNumberChange}
        />
      </label>
      <p>Current value: {number}</p>
      <input type="submit" />
    </form>
    <div>
      <p>UI state: {countState}</p>
      <p>UI ref: {countRef.current}</p>
      <button onClick={handleClick}>Check hook difference</button>
    </div>
    </div>
  );
}
