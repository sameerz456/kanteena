import {Link} from 'react-router-dom';
export default function UnauthorizedPage(){return <div className='card m-10 text-center'><h1 className='text-2xl font-bold mb-2'>Unauthorized</h1><p className='mb-2'>Your role cannot access this page.</p><Link className='text-brand-700 underline' to='/'>Go to my dashboard</Link></div>;}
