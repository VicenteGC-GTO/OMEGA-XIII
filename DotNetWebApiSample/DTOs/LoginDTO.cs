using System.ComponentModel.DataAnnotations;

public class LoginDTO
{
    [Required]
    public string Usuario { get; set; } = string.Empty;

    [Required]
    public string Password { get; set; } = string.Empty;
}