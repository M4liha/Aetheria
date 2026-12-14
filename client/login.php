<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Log in</title>
</head>
<body>

    <form action="login.php" method="post">

        <label for="email">Email</label>
        <input type="email" name="email" id="email" placeholder="email@gmail.com" required>
        
        <label for="password">Password</label>
        <input type="password" name="password" id="password" placeholder="password" required>

        <button type="submit">Log in</button>

    </form>

    <h2>Don't have an account?</h2>
    
    <a href="register.php">Register</a>
    
</body>
</html>