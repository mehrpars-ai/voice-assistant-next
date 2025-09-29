import { NextRequest, NextResponse } from 'next/server'

// Helper function to handle CORS
function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.headers.set('Access-Control-Allow-Credentials', 'true')
  return response
}

// OPTIONS handler for CORS
export async function OPTIONS() {
  return handleCORS(new NextResponse(null, { status: 200 }))
}

// Main handler function that proxies to external API
async function handleRoute(request, { params }) {
  try {
    const { path = [] } = params
    const pathString = path.join('/')
    
    // External API base URL
    const baseUrl = 'https://pejvak.mehrparsict.com'
    const targetUrl = `${baseUrl}/api/v1/${pathString}`
    
    // Get search params from the request URL
    const url = new URL(request.url)
    const searchParams = url.searchParams.toString()
    const fullUrl = searchParams ? `${targetUrl}?${searchParams}` : targetUrl

    // Prepare headers for external API
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    }

    // Get authorization header if present
    const authHeader = request.headers.get('Authorization')
    if (authHeader) {
      headers['Authorization'] = authHeader
    }

    // Prepare request options
    const options = {
      method: request.method,
      headers,
    }

    // Add body for POST, PUT, PATCH requests
    if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
      try {
        const body = await request.text()
        if (body) {
          options.body = body
        }
      } catch (error) {
        console.error('Error reading request body:', error)
      }
    }

    // Make the request to the external API
    const response = await fetch(fullUrl, options)
    
    // Get response data
    const responseText = await response.text()
    let responseData
    
    try {
      responseData = JSON.parse(responseText)
    } catch {
      responseData = { message: responseText }
    }

    // Return the proxied response
    const nextResponse = NextResponse.json(responseData, {
      status: response.status,
    })

    return handleCORS(nextResponse)

  } catch (error) {
    console.error('API Proxy Error:', error)
    const errorResponse = NextResponse.json(
      { 
        error: 'Proxy Error',
        message: error.message,
        path: params?.path?.join('/') || ''
      },
      { status: 500 }
    )
    return handleCORS(errorResponse)
  }
}

// Export all HTTP methods
export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute