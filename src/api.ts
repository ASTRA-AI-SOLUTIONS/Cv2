import { db } from './firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { defaultData, type ResumeData } from './data';

// Cv2 uses its own Firestore document so edits here never affect the original portfolio (main_resume).
export const RESUME_DOC_ID = 'cv2_resume';
export const ADMIN_EMAIL = 'sarovarlakes@gmail.com';
const COLLECTION = 'resumes';

export const getResumeRef = () => doc(db, COLLECTION, RESUME_DOC_ID);

function mergeWithDefault(data: any): ResumeData {
  return {
    hero: { ...defaultData.hero, ...data?.hero },
    contact: { ...defaultData.contact, ...data?.contact },
    featuredProjects: Array.isArray(data?.featuredProjects) && data.featuredProjects.length > 0
      ? data.featuredProjects
      : defaultData.featuredProjects,
    education: Array.isArray(data?.education) ? data.education : defaultData.education,
    experiences: Array.isArray(data?.experiences) ? data.experiences : defaultData.experiences,
    skillCategories: Array.isArray(data?.skillCategories) && data.skillCategories.length > 0
      ? data.skillCategories
      : defaultData.skillCategories,
  };
}

export async function fetchResumeData(): Promise<ResumeData> {
  const ref = getResumeRef();
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      return defaultData;
    }
    return mergeWithDefault(snap.data());
  } catch (err) {
    console.error('Error fetching data:', err);
    return defaultData;
  }
}

export function subscribeToResumeData(callback: (data: ResumeData) => void) {
  const ref = getResumeRef();
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        callback(mergeWithDefault(snap.data()));
      }
    },
    (error) => {
      console.error('Snapshot error:', error);
    }
  );
}

export async function saveResumeData(data: ResumeData) {
  const ref = getResumeRef();
  await setDoc(ref, data);
}
