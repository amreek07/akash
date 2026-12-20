export const paths = {
  root: '/',
  login: '/login',
  forgetPassword: '/forget-password',
  verifyOtp: '/verify-otp',
  resetPassword: '/reset-password',
  dashboard: '/dashboard',
  courses: '/courses',
  courseNew: '/courses/new',
  courseDetails: (id) => `/courses/${id}`,
  courseEdit: (id) => `/courses/${id}/edit`,
  categories: '/categories',
  categoryNew: '/categories/new',
  categoryEdit: (id) => `/categories/${id}/edit`,
  partners: '/partners',
  partnerNew: '/partners/new',
  partnerEdit: (id) => `/partners/${id}/edit`,
  students: '/students',
  studentNew: '/students/new',
  studentDetails: (id) => `/students/${id}`,
  studentEdit: (id) => `/students/${id}/edit`,
  reviews: '/reviews',
  reviewNew: '/reviews/new',
  reviewEdit: (id) => `/reviews/${id}/edit`,
  profile: '/profile',
  profileEdit: '/profile/edit',
  changePassword: '/profile/change-password',
  notifications: '/notifications',
  responses: '/responses/registrations',
  responseTab: (kind) => `/responses/${kind}`,
  responseDetails: (kind, id) => `/responses/${kind}/${id}`,
  content: '/content/general',
  contentGeneral: '/content/general',
  contentAbout: '/content/about',
  contentGallery: '/content/gallery',
  contentFooter: '/content/footer',
  galleryNew: '/content/gallery/new',
  galleryEdit: (id) => `/content/gallery/${id}/edit`,
}

export const pageTitles = {
  [paths.login]: 'Sign in',
  [paths.forgetPassword]: 'Forget password',
  [paths.verifyOtp]: 'Verify code',
  [paths.resetPassword]: 'Reset password',
  [paths.dashboard]: 'Dashboard',
  [paths.courses]: 'Courses',
  [paths.categories]: 'Categories',
  [paths.categoryNew]: 'Add category',
  [paths.partners]: 'Partners',
  [paths.partnerNew]: 'Add partner',
  [paths.students]: 'Students',
  [paths.studentNew]: 'Add student',
  [paths.reviews]: 'Reviews',
  [paths.reviewNew]: 'Add review',
  [paths.profile]: 'Profile',
  [paths.profileEdit]: 'Edit profile',
  [paths.changePassword]: 'Change password',
  [paths.notifications]: 'Notifications',
  [paths.responses]: 'Responses',
  '/responses/enquiries': 'Responses',
  '/responses/general': 'Responses',
  [paths.contentGeneral]: 'General',
  [paths.contentAbout]: 'About us',
  [paths.contentGallery]: 'Gallery',
  [paths.galleryNew]: 'Add image',
  [paths.contentFooter]: 'Footer',
}

export function resolvePageTitle(pathname) {
  if (pageTitles[pathname]) return pageTitles[pathname]
  if (pathname === paths.courseNew) return 'Add course'
  if (/^\/courses\/[^/]+\/edit$/.test(pathname)) return 'Edit course'
  if (/^\/courses\/[^/]+$/.test(pathname)) return 'Course details'
  if (/^\/categories\/[^/]+\/edit$/.test(pathname)) return 'Edit category'
  if (/^\/partners\/[^/]+\/edit$/.test(pathname)) return 'Edit partner'
  if (/^\/students\/[^/]+\/edit$/.test(pathname)) return 'Edit student'
  if (/^\/students\/[^/]+$/.test(pathname)) return 'Student details'
  if (/^\/reviews\/[^/]+\/edit$/.test(pathname)) return 'Edit review'
  if (/^\/responses\/(registrations|enquiries|general)\/[^/]+$/.test(pathname)) return 'Response details'
  if (/^\/content\/gallery\/[^/]+\/edit$/.test(pathname)) return 'Edit image'
  return 'Coding Hubs Institute'
}
