import { useEffect, useState } from 'react'

export interface ContactInfo {
  owner: string
  address: string
  phone1: string
  phone2: string
  email: string
  hoursWeekday: string
  hoursSunday: string
}

export const DEFAULT_CONTACT: ContactInfo = {
  owner: 'Vinayak Vishwanath Karpe',
  address: 'Karpe Farm House, Malwadgoan Road, Kamalpur, Takalibhan, Shrirampur 413725, Maharashtra, India',
  phone1: '9637494175',
  phone2: '9130931719',
  email: 'hivetech1010@gmail.com',
  hoursWeekday: 'Mon - Sat: 6:00 AM - 7:00 PM',
  hoursSunday: 'Sunday: 7:00 AM - 2:00 PM',
}

/** Contact details saved in the admin panel, or the defaults until they load. */
export function useContactInfo(): ContactInfo {
  const [info, setInfo] = useState(DEFAULT_CONTACT)
  useEffect(() => {
    fetch('/api/admin/content?section=contact-info')
      .then(r => r.json())
      .then(data => { if (data.content?.extraData) setInfo({ ...DEFAULT_CONTACT, ...data.content.extraData }) })
      .catch(() => {})
  }, [])
  return info
}

/** The last ten digits, when the number is a plain or +91 Indian number. */
function indianNumber(phone: string): string | null {
  return phone.replace(/[\s-]/g, '').match(/^(?:\+?91|0)?(\d{10})$/)?.[1] ?? null
}

export function formatPhone(phone: string): string {
  const n = indianNumber(phone)
  return n ? `+91 ${n.slice(0, 5)} ${n.slice(5)}` : phone
}

export function telHref(phone: string): string {
  const n = indianNumber(phone)
  return `tel:${n ? `+91${n}` : phone.replace(/[^\d+]/g, '')}`
}
