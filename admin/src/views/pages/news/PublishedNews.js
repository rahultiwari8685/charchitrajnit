import React, { useEffect, useState } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CFormInput,
  CForm,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CButton,
  CPagination,
  CPaginationItem,
} from '@coreui/react'

import { cilTrash, cilPencil } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import setting from '../../../setting.json'
import secureLocalStorage from 'react-secure-storage'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const ITEMS_PER_PAGE = 30

const readLoginInfo = () => {
  try {
    const stored = secureLocalStorage.getItem('logininfo')

    return (
      (typeof stored === 'string'
        ? JSON.parse(stored)
        : stored) || {}
    )
  } catch {
    return {}
  }
}

const PublishedNews = () => {
  const navigate = useNavigate()

  const [newsList, setNewsList] = useState([])
  const [userList, setUserList] = useState([])
  const [categoryList, setCategoryList] = useState([])

  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalNews, setTotalNews] = useState(0)
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)
  const [errorMessage, setErrorMessage] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const [searchText, setSearchText] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedAuthor, setSelectedAuthor] = useState('')

  const loginInfo = readLoginInfo()

  const token =
    typeof loginInfo.token === 'string'
      ? loginInfo.token.trim()
      : ''

  const userRole = String(
    loginInfo.role ?? loginInfo.user?.role ?? '',
  ).trim()

  const currentUserId = String(
    loginInfo.user?.id ??
      loginInfo.user?._id ??
      '',
  ).trim()

  const postPermission = String(
    loginInfo.user?.post_permission ??
      loginInfo.post_permission ??
      '',
  ).trim()

  const itemsPerPage = ITEMS_PER_PAGE


const getNewsDate = (news) => {
  const value =
    news.publishedAt ||
    news.scheduledAt ||
    news.createdAt;

  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? null
    : date;
};

const formatNewsDate = (news) => {
  const date = getNewsDate(news);

  if (!date) return '-';

  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};


  const changeFilter = (setter, value) => {
    setCurrentPage(1)
    setter(value)
  }


  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    setLoading(true)
    setErrorMessage('')

    const fetchNews = async () => {
      try {
        if (!token) {
          throw new Error(
            'Login session expired. Please log in again.',
          )
        }

        if (fromDate && toDate && fromDate > toDate) {
          throw new Error(
            'Start date cannot be after end date.',
          )
        }

        const params = new URLSearchParams({
          lang: 'hi',
          page: String(currentPage),
          limit: String(ITEMS_PER_PAGE),

          // Remove this line to show all published news dates.
          recent: '1',
        })

        // Search by title or subtitle.

        if (searchText.trim()) {
          params.set('search', searchText.trim())
        }

        // Category filter.

        if (selectedCategory) {
          params.set('category', selectedCategory)
        }

        // Role 3 can view their own articles in this listing.

        if (userRole === '3') {
          if (!currentUserId) {
            throw new Error('User ID is missing.')
          }

          params.set('author', currentUserId)

        } else if (selectedAuthor) {
          params.set('author', selectedAuthor)
        }

        // Date filters.

        if (fromDate) {
          params.set('fromDate', fromDate)
        }

        if (toDate) {
          params.set('toDate', toDate)
        }

        const res = await fetch(
          `${setting.api}/api/news/getAllNews?${params.toString()}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: 'no-store',
            signal,
          },
        )

        const result = await res.json()

        if (signal.aborted) return

        if (res.status === 401) {
          throw new Error(
            'Session expired. Please log in again.',
          )
        }

        if (
          !res.ok ||
          result.status !== true ||
          !Array.isArray(result.data)
        ) {
          throw new Error(
            result.message || 'Failed to load news.',
          )
        }

        const total = Number(result.total)
        const pages = Number(result.totalPages)
        const returnedPage = Number(result.page)

        if (
          !Number.isSafeInteger(total) ||
          total < 0 ||
          !Number.isSafeInteger(pages) ||
          pages < 0 ||
          !Number.isSafeInteger(returnedPage) ||
          returnedPage < 1 ||
          returnedPage > Math.max(1, pages)
        ) {
          throw new Error(
            'Invalid pagination response.',
          )
        }

        // Verify that the API is returning published articles.

        if (
          result.data.some(
            (item) => Number(item.type) !== 1,
          )
        ) {
          throw new Error(
            'Published-only filter is not active on the API.',
          )
        }

        // Store pagination values returned by the backend.

        setTotalNews(total)
        setTotalPages(pages)

        // Correct current page if the last page was deleted.

        if (returnedPage !== currentPage) {
          setNewsList([])
          setCurrentPage(returnedPage)
          return
        }

        // Do not use slice() or filter() again.
        // Backend has already filtered and paginated the news.

        setNewsList(result.data)

      } catch (error) {
        if (
          signal.aborted ||
          error.name === 'AbortError'
        ) {
          return
        }

        console.error(
          'Error fetching news:',
          error,
        )

        setNewsList([])
        setTotalNews(0)
        setTotalPages(0)

        setErrorMessage(
          error.message || 'Unable to load news.',
        )

      } finally {
        if (!signal.aborted) {
          setLoading(false)
        }
      }
    }

    // Debounce search and filter requests.

    const timeout = setTimeout(fetchNews, 300)

    return () => {
      clearTimeout(timeout)
      controller.abort()
    }

  }, [
    currentPage,
    searchText,
    selectedCategory,
    selectedAuthor,
    fromDate,
    toDate,
    userRole,
    currentUserId,
    token,
    reloadKey,
  ])


  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    const fetchCategories = async () => {
      try {
        const res = await fetch(
          `${setting.api}/api/categories/getAllCategory`,
          { signal },
        )

        const data = await res.json()

        if (
          !signal.aborted &&
          res.ok &&
          Array.isArray(data.data)
        ) {
          setCategoryList(data.data)
        }

      } catch (error) {
        if (!signal.aborted) {
          console.error('Category error:', error)
        }
      }
    }

    const fetchAuthors = async () => {
      try {
        if (!token) return

        const res = await fetch(
          `${setting.api}/api/users/getAllUser`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal,
          },
        )

        const data = await res.json()

        if (
          !signal.aborted &&
          res.ok &&
          Array.isArray(data.data)
        ) {
          setUserList(data.data)
        }

      } catch (error) {
        if (!signal.aborted) {
          console.error('Author error:', error)
        }
      }
    }

    fetchCategories()
    fetchAuthors()

    return () => controller.abort()

  }, [token])


  const handleEdit = (news) => {
    navigate(`/UpdateNews/${news._id}`)
  }


  const handleDelete = async (id) => {
    if (userRole !== '1' || deletingId) {
      return
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete this news?',
    )

    if (!confirmed) return

    try {
      const activeToken = readLoginInfo().token

      if (!activeToken) {
        throw new Error('Please log in again.')
      }

      setDeletingId(id)

      const response = await fetch(
        `${setting.api}/api/news/deleteNews/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${activeToken}`,
          },
        },
      )

      const data = await response.json()

      if (
        !response.ok ||
        data.status !== true
      ) {
        throw new Error(
          data.message || 'Delete failed.',
        )
      }

      toast.success('News deleted successfully')

      // Refresh the API data without reloading the browser.

      setReloadKey((prev) => prev + 1)

    } catch (error) {
      console.error('Delete Error:', error)

      toast.error(
        error.message || 'Something went wrong.',
      )

    } finally {
      setDeletingId(null)
    }
  }

  const paginatedItems = newsList

  const visiblePages = [
    ...new Set([
      1,
      currentPage - 2,
      currentPage - 1,
      currentPage,
      currentPage + 1,
      currentPage + 2,
      totalPages,
    ]),
  ]
    .filter(
      (page) =>
        page >= 1 &&
        page <= totalPages,
    )
    .sort((a, b) => a - b)

  return (
    <CCard className="shadow-sm border-0 rounded-4">

      {/* HEADER */}

      <CCardHeader className="bg-dark text-white fw-bold px-4 py-3 shadow-sm">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="bi bi-play-circle-fill me-2 text-danger" />
            Published News
          </h5>
        </div>
      </CCardHeader>

      <CCardBody>

        {/* FILTERS */}

        <CForm
          className="mb-4"
          onSubmit={(e) => e.preventDefault()}
        >
          <CRow className="g-3">

            {/* FROM DATE */}

            <CCol md={3}>
              <CFormInput
                type="date"
                value={fromDate}
                onChange={(e) =>
                  changeFilter(
                    setFromDate,
                    e.target.value,
                  )
                }
              />
            </CCol>

            {/* TO DATE */}

            <CCol md={3}>
              <CFormInput
                type="date"
                value={toDate}
                onChange={(e) =>
                  changeFilter(
                    setToDate,
                    e.target.value,
                  )
                }
              />
            </CCol>

            {/* CATEGORY */}

            <CCol md={3}>
              <select
                className="form-select"
                value={selectedCategory}
                onChange={(e) =>
                  changeFilter(
                    setSelectedCategory,
                    e.target.value,
                  )
                }
              >
                <option value="">
                  All Categories
                </option>

                {categoryList.map((cat) => (
                  <option
                    key={cat._id}
                    value={cat._id}
                  >
                    {cat.name}
                  </option>
                ))}
              </select>
            </CCol>

            {/* AUTHORS */}

            <CCol md={3}>
              <select
                className="form-select"
                value={selectedAuthor}
                disabled={userRole === '3'}
                onChange={(e) =>
                  changeFilter(
                    setSelectedAuthor,
                    e.target.value,
                  )
                }
              >
                <option value="">
                  All Authors
                </option>

                {userList.map((user) => (
                  <option
                    key={user._id || user.id}
                    value={user._id || user.id}
                  >
                    {user.name}
                  </option>
                ))}
              </select>
            </CCol>

            {/* SEARCH */}

            <CCol md={12}>
              <CFormInput
                placeholder="Search by Title"
                value={searchText}
                onChange={(e) =>
                  changeFilter(
                    setSearchText,
                    e.target.value,
                  )
                }
              />
            </CCol>

          </CRow>
        </CForm>

        {/* LOADING */}

        {loading ? (
          <div className="text-center py-5">
            <div
              className="spinner-border text-primary"
              role="status"
            />
          </div>
        ) : errorMessage ? (

          /* ERROR MESSAGE */

          <div
            className="alert alert-warning"
            role="alert"
          >
            {errorMessage}

            <CButton
              color="secondary"
              size="sm"
              className="ms-2"
              onClick={() =>
                setReloadKey((prev) => prev + 1)
              }
            >
              Retry
            </CButton>
          </div>

        ) : (
          <>

            {/* TABLE */}

            <CTable
              align="middle"
              hover
              responsive
              bordered
            >
              <CTableHead color="light">
                <CTableRow>
                  <CTableHeaderCell>#</CTableHeaderCell>
                  <CTableHeaderCell>Title</CTableHeaderCell>
                  <CTableHeaderCell>Category</CTableHeaderCell>
                  <CTableHeaderCell>Author</CTableHeaderCell>
                  <CTableHeaderCell>
                    Published Date & Time
                  </CTableHeaderCell>
                  <CTableHeaderCell>Views</CTableHeaderCell>
                  <CTableHeaderCell>Action</CTableHeaderCell>
                </CTableRow>
              </CTableHead>

              <CTableBody>

                {paginatedItems.length === 0 ? (
                  <CTableRow>
                    <CTableDataCell
                      colSpan={7}
                      className="text-center py-4"
                    >
                      No published news found
                    </CTableDataCell>
                  </CTableRow>
                ) : (

                  paginatedItems.map((news, index) => {

                    const actualIndex =
                      (currentPage - 1) *
                        itemsPerPage +
                      index

                    return (
                      <CTableRow key={news._id}>

                        <CTableDataCell>
                          {actualIndex + 1}
                        </CTableDataCell>

                        {/* TITLE */}

                        <CTableDataCell>
                          <a
                            href={`https://charchitrajnit.com/${news.categories?.[0]?.slug}/${news.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              textDecoration: 'none',
                              color: '#0d6efd',
                              fontWeight: '500',
                              cursor: 'pointer',
                            }}
                          >
                            {news.title}
                          </a>
                        </CTableDataCell>

                        {/* CATEGORY */}

                        <CTableDataCell>
                          {news.categories?.length
                            ? news.categories
                                .map((cat) => cat.name)
                                .join(', ')
                            : '-'}
                        </CTableDataCell>

                        {/* AUTHOR */}

                        <CTableDataCell>
                          {news.author?.name || 'N/A'}
                        </CTableDataCell>

                        {/* DATE */}

                        <CTableDataCell>
                          {formatNewsDate(news)}
                        </CTableDataCell>

                        {/* VIEWS */}

                        <CTableDataCell>
                          {news.views || 0}
                        </CTableDataCell>

                        {/* ACTION BUTTONS */}

                        <CTableDataCell>

                          {postPermission !== '1' && (
                            <CButton
                              size="sm"
                              color="primary"
                              className="rounded-pill px-3 shadow-sm fw-semibold me-2"
                              onClick={() =>
                                handleEdit(news)
                              }
                            >
                              <CIcon icon={cilPencil} /> Edit
                            </CButton>
                          )}

                          {userRole === '1' && (
                            <CButton
                              size="sm"
                              color="danger"
                              className="rounded-pill px-3 shadow-sm fw-semibold"
                              disabled={Boolean(deletingId)}
                              onClick={() =>
                                handleDelete(news._id)
                              }
                            >
                              <CIcon icon={cilTrash} />{' '}
                              {deletingId === news._id
                                ? 'Deleting...'
                                : 'Delete'}
                            </CButton>
                          )}

                        </CTableDataCell>

                      </CTableRow>
                    )
                  })

                )}

              </CTableBody>
            </CTable>

            {/* PAGINATION SUMMARY */}

            {totalNews > 0 && (
              <div className="text-center text-muted mt-3">

                Showing{' '}

                {(currentPage - 1) *
                  itemsPerPage +
                  1}

                {' - '}

                {Math.min(
                  (currentPage - 1) *
                    itemsPerPage +
                    newsList.length,
                  totalNews,
                )}

                {' of '}

                {totalNews} published articles

              </div>
            )}


            {totalPages > 1 && (
              <div className="d-flex justify-content-center mt-4">

                <CPagination align="center">

                  {/* PREVIOUS */}

                  <CPaginationItem
                    disabled={
                      currentPage <= 1 || loading
                    }
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.max(1, prev - 1),
                      )
                    }
                  >
                    Previous
                  </CPaginationItem>

                  {/* PAGE NUMBERS */}

                  {visiblePages.map((page, index) => (
                    <React.Fragment key={page}>

                      {index > 0 &&
                        page -
                          visiblePages[index - 1] >
                          1 && (
                          <CPaginationItem disabled>
                            ...
                          </CPaginationItem>
                        )}

                      <CPaginationItem
                        active={currentPage === page}
                        onClick={() =>
                          setCurrentPage(page)
                        }
                      >
                        {page}
                      </CPaginationItem>

                    </React.Fragment>
                  ))}

                  {/* NEXT */}

                  <CPaginationItem
                    disabled={
                      currentPage >= totalPages ||
                      loading
                    }
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.min(
                          totalPages,
                          prev + 1,
                        ),
                      )
                    }
                  >
                    Next
                  </CPaginationItem>

                </CPagination>

              </div>
            )}

          </>
        )}

      </CCardBody>
    </CCard>
  )
}

export default PublishedNews