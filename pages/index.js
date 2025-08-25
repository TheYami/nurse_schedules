import { useEffect } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'
import LoadingAnimetion from '@/components/LoadingAnimetion'

export default function IndexPage() {
  const router = useRouter()

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      try {
        const res = await axios.get('/api/user/data', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const role = res.data.role
        if (role === 'nursePage') {
          router.push('/nurse')
        } else if (role === 'head_nurse') {
          router.push('/headNursePage')
        } else {
          localStorage.removeItem('token')
          router.push('/login')
        }
      } catch (err) {
        console.error('Auth error:', err)
        localStorage.removeItem('token')
        router.push('/login')
      }
    }

    checkAuthAndRedirect()
  }, [router])

  return (
    <div className="h-screen flex justify-center items-center">
      <LoadingAnimetion size={80} color="text-blue-600"/>
    </div>
  )
}
