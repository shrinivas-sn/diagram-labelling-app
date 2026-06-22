import { supabase, isSupabaseConfigured } from './supabaseClient'

// Generate activity code (e.g. BIO001)
export function generateActivityCode(subject, index) {
  const cleanSubject = (subject || 'ACT').trim()
  const prefix = cleanSubject.substring(0, 3).toUpperCase().padEnd(3, 'X')
  const number = String(index).padStart(3, '0')
  return `${prefix}${number}`
}

// Helper to get total activity count for code generation
async function getNextIndex() {
  if (isSupabaseConfigured) {
    try {
      const { count, error } = await supabase
        .from('activities')
        .select('*', { count: 'exact', head: true })
      if (error) throw error
      return (count || 0) + 1
    } catch (err) {
      console.error('Error getting supabase count, using timestamp fallback:', err)
      return Math.floor(Date.now() % 1000)
    }
  } else {
    const activities = JSON.parse(localStorage.getItem('diagram_activities') || '[]')
    return activities.length + 1
  }
}

export const db = {
  // Check if we are running in demo mode
  isDemoMode: !isSupabaseConfigured,

  // Fetch all activities
  async fetchAllActivities() {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('activities')
        .select(`
          *,
          labels (*)
        `)
        .order('created_at', { ascending: false })
      
      if (error) {
        console.error('Error fetching from Supabase:', error)
        throw error
      }
      return data
    } else {
      const activities = JSON.parse(localStorage.getItem('diagram_activities') || '[]')
      const labels = JSON.parse(localStorage.getItem('diagram_labels') || '[]')
      
      // Match labels to activities
      return activities.map(act => ({
        ...act,
        labels: labels.filter(lbl => lbl.activity_id === act.id)
      })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    }
  },

  // Fetch a single activity by its code (case insensitive)
  async fetchActivityByCode(code) {
    const cleanCode = code.trim().toUpperCase()
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('activities')
        .select(`
          *,
          labels (*)
        `)
        .eq('activity_code', cleanCode)
        .maybeSingle()
      
      if (error) {
        console.error('Error fetching activity:', error)
        throw error
      }
      return data
    } else {
      const activities = JSON.parse(localStorage.getItem('diagram_activities') || '[]')
      const labels = JSON.parse(localStorage.getItem('diagram_labels') || '[]')
      
      const activity = activities.find(act => act.activity_code.toUpperCase() === cleanCode)
      if (!activity) return null

      return {
        ...activity,
        labels: labels.filter(lbl => lbl.activity_id === activity.id)
      }
    }
  },

  // Save an activity (handles both insert and update)
  async saveActivity(activityData, labelsData, existingId = null) {
    const nextIndex = await getNextIndex()
    const activityId = existingId || crypto.randomUUID()
    const activityCode = activityData.activity_code || generateActivityCode(activityData.subject, nextIndex)

    const activityRow = {
      title: activityData.title,
      subject: activityData.subject,
      grade: activityData.grade,
      description: activityData.description || '',
      image_url: activityData.image_url,
      activity_code: activityCode,
      updated_at: new Date().toISOString()
    }

    if (isSupabaseConfigured) {
      if (existingId) {
        // Update existing activity
        const { error: actError } = await supabase
          .from('activities')
          .update(activityRow)
          .eq('id', existingId)
        
        if (actError) throw actError

        // Delete existing labels and insert new ones
        const { error: delError } = await supabase
          .from('labels')
          .delete()
          .eq('activity_id', existingId)
        
        if (delError) throw delError
      } else {
        // Insert new activity
        const { error: actError } = await supabase
          .from('activities')
          .insert({ ...activityRow, id: activityId, created_at: new Date().toISOString() })
        
        if (actError) throw actError
      }

      // Insert labels
      const labelRows = labelsData.map(lbl => ({
        activity_id: activityId,
        label_number: lbl.label_number,
        correct_name: lbl.correct_name,
        dot_x: lbl.dot_x,
        dot_y: lbl.dot_y,
        box_x: lbl.box_x,
        box_y: lbl.box_y,
        created_at: new Date().toISOString()
      }))

      const { error: lblError } = await supabase
        .from('labels')
        .insert(labelRows)
      
      if (lblError) throw lblError

      return activityCode
    } else {
      // LocalStorage mode
      let activities = JSON.parse(localStorage.getItem('diagram_activities') || '[]')
      let labels = JSON.parse(localStorage.getItem('diagram_labels') || '[]')

      if (existingId) {
        // Update activity
        activities = activities.map(act => 
          act.id === existingId 
            ? { ...act, ...activityRow } 
            : act
        )
        // Remove old labels
        labels = labels.filter(lbl => lbl.activity_id !== existingId)
      } else {
        // Create new
        activities.push({
          id: activityId,
          ...activityRow,
          created_at: new Date().toISOString()
        })
      }

      // Add new labels
      const newLabels = labelsData.map(lbl => ({
        id: crypto.randomUUID(),
        activity_id: activityId,
        label_number: lbl.label_number,
        correct_name: lbl.correct_name,
        dot_x: lbl.dot_x,
        dot_y: lbl.dot_y,
        box_x: lbl.box_x,
        box_y: lbl.box_y,
        created_at: new Date().toISOString()
      }))

      labels.push(...newLabels)

      localStorage.setItem('diagram_activities', JSON.stringify(activities))
      localStorage.setItem('diagram_labels', JSON.stringify(labels))

      return activityCode
    }
  },

  // Delete an activity
  async deleteActivity(id) {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('activities')
        .delete()
        .eq('id', id)
      
      if (error) throw error
    } else {
      let activities = JSON.parse(localStorage.getItem('diagram_activities') || '[]')
      let labels = JSON.parse(localStorage.getItem('diagram_labels') || '[]')

      activities = activities.filter(act => act.id !== id)
      labels = labels.filter(lbl => lbl.activity_id !== id)

      localStorage.setItem('diagram_activities', JSON.stringify(activities))
      localStorage.setItem('diagram_labels', JSON.stringify(labels))
    }
  },

  // Upload image
  async uploadImage(file) {
    if (isSupabaseConfigured) {
      const fileExt = file.name.split('.').pop()
      const fileName = `${crypto.randomUUID()}.${fileExt}`
      const filePath = `uploads/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('diagram-images')
        .upload(filePath, file)

      if (uploadError) {
        console.error('Upload error detail:', uploadError)
        throw uploadError
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('diagram-images')
        .getPublicUrl(filePath)

      return publicUrl
    } else {
      // LocalStorage mode: convert image to base64 Data URL
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = (error) => reject(error)
        reader.readAsDataURL(file)
      })
    }
  }
}
