export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-8xl font-serif text-primary mb-4">404</h1>
      <h2 className="text-2xl font-serif mb-6 text-foreground">Page not found</h2>
      <p className="text-muted-foreground max-w-md mb-8">
        The scent you're looking for seems to have evaporated. This page doesn't exist in the collection.
      </p>
      <a href="/" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">
        Return to Dashboard
      </a>
    </div>
  )
}
