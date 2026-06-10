$root = "C:\tmp\linggui-bafa"
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 8787)
$listener.Start()

function Get-ContentType($file) {
  switch ([System.IO.Path]::GetExtension($file).ToLowerInvariant()) {
    ".html" { "text/html; charset=utf-8" }
    ".css" { "text/css; charset=utf-8" }
    ".js" { "application/javascript; charset=utf-8" }
    default { "application/octet-stream" }
  }
}

try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $stream = $client.GetStream()
      $reader = [System.IO.StreamReader]::new($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
      $requestLine = $reader.ReadLine()
      while ($reader.ReadLine()) {}

      $urlPath = "/"
      if ($requestLine -match "^GET\s+([^\s]+)") {
        $urlPath = [Uri]::UnescapeDataString($Matches[1].Split("?")[0])
      }
      if ($urlPath -eq "/") {
        $urlPath = "/index.html"
      }

      $relative = $urlPath.TrimStart("/").Replace("/", [System.IO.Path]::DirectorySeparatorChar)
      $file = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($root, $relative))
      $status = "200 OK"
      $body = @()
      $type = Get-ContentType $file

      if (-not $file.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
        $status = "403 Forbidden"
        $body = [System.Text.Encoding]::UTF8.GetBytes("Forbidden")
        $type = "text/plain; charset=utf-8"
      }
      elseif (-not [System.IO.File]::Exists($file)) {
        $status = "404 Not Found"
        $body = [System.Text.Encoding]::UTF8.GetBytes("Not found")
        $type = "text/plain; charset=utf-8"
      }
      else {
        $body = [System.IO.File]::ReadAllBytes($file)
      }

      $headers = "HTTP/1.1 $status`r`nContent-Type: $type`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
      $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headers)
      $stream.Write($headerBytes, 0, $headerBytes.Length)
      $stream.Write($body, 0, $body.Length)
    }
    finally {
      $client.Close()
    }
  }
}
finally {
  $listener.Stop()
}
