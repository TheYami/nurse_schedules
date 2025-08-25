import { useState,React } from 'react'
import axios from 'axios'
import { useRouter } from 'next/router'
import LoadingAnimation from './LoadingAnimetion'

export default function AuthForm({mode}) {
    const isLogin = mode === 'login'
    const router = useRouter()

    const [loading, setLoading] = useState(false)
    
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    const [successful, setSuccessful] = useState('')
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        if(!email || !password || (mode !== 'login' && (!fullName || !confirmPassword))) {
            alert('Please fill in all fields')
            setLoading(false)
            return
        }

        if (mode !== 'login' && password !== confirmPassword) {
            alert('Passwords do not match')
            setLoading(false)
            return
        }

        try{
            if(mode === 'login') {
                const response = await axios.post('/api/auth/login',{
                    email: email,
                    password: password
                })

                localStorage.setItem('token', response.data.token)

                if(response.data.role === 'head_nurse'){
                    router.push('/headNursePage')
                }else if(response.data.role === 'nurse'){
                    router.push('/nursePage')
            }
            }else{
                 const response = await axios.post('/api/auth/signup', {
                name: fullName,
                email: email,
                password: password
            })
    
            setSuccessful(response.data.message || "sign up successful")
            router.push('/login')
            }   
           
        }catch(error){
            if(error.response && error.response.data?.message){
                setError(error.response.data.message)
                setLoading(false)
            }else{
                setError("Something went wrong, please try again later")
                setLoading(false)
            }
        }finally{
            setLoading(false)
        }
        
    }
  return (
    <div className="w-full max-w-md bg-white bg-opacity-90 p-6 sm:p-8 rounded-xl shadow-lg">
      <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-center text-gray-800">
        {isLogin ? 'Login' : 'Sign Up'}
      </h2>

    <div className="relative w-full rounded-xl">
      <form className="space-y-4" onSubmit={handleSubmit}>
        {mode !== "login" && (
            <input
                    type="text"
                    placeholder="Full Name"
                    onChange={(e) => setFullName(e.target.value)}
                    value={fullName}
                    className="w-full px-4 py-2 border border-gray-300 bg-white text-black rounded-md placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
  
        )}
            <input
                type="email"
                placeholder="Email"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                className="w-full px-4 py-2 border border-gray-300 bg-white text-black rounded-md placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <input
                type="password"
                placeholder="Password"
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                className="w-full px-4 py-2 border border-gray-300 bg-white text-black rounded-md placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

             {mode !== "login" && (
                <input
                    type="password"
                    placeholder="Confirm Password"
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    value={confirmPassword}
                    className="w-full px-4 py-2 border border-gray-300 bg-white text-black rounded-md placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            )}
        
                <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition cursor-pointer font-semibold"
                >
                {isLogin ? 'Login' : 'Sign Up'}
                </button>
        </form>

            {loading && (
                   <div className="absolute inset-0 bg-opacity-70 flex justify-center items-center rounded-xl">
                        <LoadingAnimation size={80} color="text-blue-600" />
                    </div>
            )}
    </div>

      <div className="mt-4 text-center text-sm">
        {isLogin ? (
          <div className='flex justify-center gap-2'>
            <p className=' text-black font-semibold'>Don't have an account?</p>
            <a href="/signup" className="text-blue-600 underline">
              Sign up
            </a>
          </div>
        ) : (
          <div className='flex justify-center gap-2'>
            <p className='text-black font-semibold'>Already have an account?</p>
            <a href="/login" className="text-blue-600 underline">
              Login
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
