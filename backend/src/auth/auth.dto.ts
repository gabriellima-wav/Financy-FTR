import { Field, InputType, ObjectType } from '@nestjs/graphql'
import {
  IsEmail,
  IsString,
  Length,
  MaxLength,
  IsByteLength,
  Matches,
} from 'class-validator'
import { Transform } from 'class-transformer'
import { SanitizeText } from '../validation'
import { User } from '../users/user.model'

@InputType()
export class LoginInput {
  @Field()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(254)
  email!: string
  @Field()
  @IsString()
  @Length(8, 72)
  @IsByteLength(8, 72)
  @Matches(/[a-z]/, { message: 'A senha deve incluir uma letra minúscula' })
  @Matches(/[A-Z]/, { message: 'A senha deve incluir uma letra maiúscula' })
  @Matches(/\d/, { message: 'A senha deve incluir um número' })
  @Matches(/[^A-Za-z0-9\s]/, { message: 'A senha deve incluir um caractere especial' })
  password!: string
}
@InputType()
export class RegisterInput extends LoginInput {
  @Field() @SanitizeText() @IsString() @Length(1, 100) name!: string
}
@ObjectType()
export class AuthPayload {
  @Field() token!: string
  @Field(() => User) user!: User
}
