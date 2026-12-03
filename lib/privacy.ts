import 'server-only';

import { ShippingAddress } from '@/types';

// The read-only demo admin is open to anyone, so it must not reveal real
// customers. Accounts from the seed data use example.com addresses and are
// fictional, so they stay readable; everyone else is masked.

const HIDDEN = 'Hidden in the demo';

const isSampleAccount = (email?: string | null) => {
  return !!email && email.toLowerCase().endsWith('@example.com');
};

// "Jane Doe" -> "J. D."
export const maskName = (name: string) => {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => `${part.charAt(0).toUpperCase()}.`)
    .join(' ');
};

// "jane.doe@gmail.com" -> "j•••@•••.com"
export const maskEmail = (email: string) => {
  const tld = email.slice(email.lastIndexOf('.'));
  return `${email.charAt(0)}•••@•••${tld}`;
};

export const maskAddress = (address: ShippingAddress): ShippingAddress => {
  return {
    fullName: maskName(address.fullName),
    streetAddress: HIDDEN,
    city: HIDDEN,
    postalCode: '•••',
    country: address.country,
  };
};

// Masks a person's name and email unless they belong to a sample account
export const maskPerson = <T extends { name: string; email: string }>(
  person: T
): T => {
  if (isSampleAccount(person.email)) return person;

  return {
    ...person,
    name: maskName(person.name),
    email: maskEmail(person.email),
  };
};

// For lists that only carry a name, such as orders: the owner's email
// decides whether the name is shown
export const maskNameOf = (name: string, email?: string | null) => {
  return isSampleAccount(email) ? name : maskName(name);
};

export { isSampleAccount };
