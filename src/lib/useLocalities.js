import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export default function useLocalities() {
  const [localities, setLocalities] = useState([])
  useEffect(() => {
    supabase.from('localities').select('id, name, ward_number').order('name').then(({ data }) => setLocalities(data ?? []))
  }, [])
  return localities
}
