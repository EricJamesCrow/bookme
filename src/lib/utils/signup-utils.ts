export const passwordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;  // checks for uppercase letters
    if (/[a-z]/.test(password)) strength += 25;  // checks for lowercase letters
    if (/[0-9]/.test(password)) strength += 25;  // checks for numbers
  
    return strength;
  };