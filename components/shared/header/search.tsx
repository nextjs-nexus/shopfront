import { Input } from '@/components/ui/input';
import { SearchIcon } from 'lucide-react';

// Compact search for the header. Category, price and rating filters live on
// the search page itself, so only the text query is asked for here.
const Search = () => {
  return (
    <form action='/search' method='GET' role='search'>
      <label htmlFor='header-search' className='sr-only'>
        Search coffee and gear
      </label>
      <div className='group relative'>
        <Input
          id='header-search'
          name='q'
          type='search'
          placeholder='Search coffee and gear'
          className='h-10 w-56 rounded-full border-input bg-secondary/60 pl-4 pr-11 transition-[width,background-color] duration-300 placeholder:text-muted-foreground focus:w-72 focus:bg-secondary lg:w-64'
        />
        <button
          type='submit'
          aria-label='Search'
          className='absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full text-foreground transition-[transform,background-color] duration-200 hover:bg-accent active:scale-90'
        >
          <SearchIcon className='size-4' />
        </button>
      </div>
    </form>
  );
};

export default Search;
