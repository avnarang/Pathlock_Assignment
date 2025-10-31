namespace Infrastructure.Auth;

public interface ITokenService
{
    string CreateToken(Guid userId, string userName);
}
