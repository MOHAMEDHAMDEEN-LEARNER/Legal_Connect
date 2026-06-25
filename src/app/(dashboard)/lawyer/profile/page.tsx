'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function LawyerProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    phone: '',
    specialization: [] as string[],
    years_of_experience: 0,
    consultation_fee: 0,
    bio: '',
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      // Fetch basic profile with role check
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .eq('role', 'lawyer')  // Only fetch if user is a lawyer
        .single();

      if (profileError) {
        console.log('Profile fetch error:', profileError.message);
        // Set defaults with user email
        setProfile({
          full_name: '',
          email: user.email || '',
          phone: '',
          specialization: [],
          years_of_experience: 0,
          consultation_fee: 0,
          bio: '',
        });
        return;
      }

      // Fetch lawyer-specific profile using lawyer_id
      const { data: lawyerData, error: lawyerError } = await supabase
        .from('lawyer_profiles')
        .select('*')
        .eq('lawyer_id', user.id)
        .single();

      if (lawyerError) {
        if (lawyerError.code === 'PGRST116') {
          // No lawyer profile exists, create one
          const { error: insertError } = await supabase
            .from('lawyer_profiles')
            .insert({
              lawyer_id: user.id,
              specialization: [],
              years_of_experience: 0,
              consultation_fee: 0,
              bio: '',
            });
          
          if (insertError) {
            console.log('Could not create lawyer profile:', insertError.message);
          }
        } else {
          console.log('Lawyer profile fetch error:', lawyerError.message);
        }
      }

      setProfile({
        full_name: profileData.full_name || '',
        email: profileData.email || user.email || '',
        phone: profileData.phone || '',
        specialization: lawyerData?.specialization || [],
        years_of_experience: lawyerData?.years_of_experience || 0,
        consultation_fee: lawyerData?.consultation_fee || 0,
        bio: lawyerData?.bio || '',
      });
    } catch (error) {
      console.log('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      // Verify user is a lawyer
      const { data: roleCheck } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (roleCheck?.role !== 'lawyer') {
        alert('Error: You must be logged in as a lawyer to update this profile.');
        return;
      }

      // Update basic profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: profile.full_name,
          phone: profile.phone,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)
        .eq('role', 'lawyer');  // Extra safety check

      if (profileError) {
        console.error('Profile update error:', profileError);
        throw profileError;
      }

      // Update/Insert lawyer profile using lawyer_id
      const { error: lawyerError } = await supabase
        .from('lawyer_profiles')
        .upsert({
          lawyer_id: user.id,
          specialization: profile.specialization,
          years_of_experience: profile.years_of_experience,
          consultation_fee: profile.consultation_fee,
          bio: profile.bio,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'lawyer_id'  // Specify the unique constraint column
        });

      if (lawyerError) {
        console.error('Lawyer profile update error:', lawyerError);
        throw lawyerError;
      }

      alert('Profile updated successfully!');
      // Refresh profile data
      fetchProfile();
    } catch (error: any) {
      console.error('Error saving profile:', error);
      alert('Failed to update profile: ' + (error.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const specializations = [
    'Criminal Law',
    'Civil Law',
    'Corporate Law',
    'Family Law',
    'Property Law',
    'Tax Law',
    'Labor Law',
    'Intellectual Property',
  ];

  const toggleSpecialization = (spec: string) => {
    setProfile((prev) => ({
      ...prev,
      specialization: prev.specialization.includes(spec)
        ? prev.specialization.filter((s) => s !== spec)
        : [...prev.specialization, spec],
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-black mb-2">Profile & Settings</h1>
        <p className="text-gray-600">Manage your professional profile</p>
      </div>

      {/* Profile Form */}
      <div className="max-w-3xl">
        <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold text-black mb-4">Basic Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-black"
                  style={{ color: '#000000' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-black"
                  style={{ color: '#000000' }}
                />
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div>
            <h3 className="text-lg font-semibold text-black mb-4">Professional Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Specialization (Select multiple)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {specializations.map((spec) => (
                    <button
                      key={spec}
                      onClick={() => toggleSpecialization(spec)}
                      className={`px-4 py-2 rounded-lg border transition-colors ${
                        profile.specialization.includes(spec)
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-black border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Years of Experience
                </label>
                <input
                  type="number"
                  value={profile.years_of_experience}
                  onChange={(e) =>
                    setProfile({ ...profile, years_of_experience: parseInt(e.target.value) || 0 })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-black"
                  style={{ color: '#000000' }}
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Consultation Fee (₹)
                </label>
                <input
                  type="number"
                  value={profile.consultation_fee}
                  onChange={(e) =>
                    setProfile({ ...profile, consultation_fee: parseInt(e.target.value) || 0 })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-black"
                  style={{ color: '#000000' }}
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Bio
                </label>
                <textarea
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-black"
                  style={{ color: '#000000' }}
                  rows={4}
                  placeholder="Tell clients about yourself..."
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4">
            <button
              onClick={handleSaveProfile}
              disabled={saving}
              className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              onClick={fetchProfile}
              className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-black"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
